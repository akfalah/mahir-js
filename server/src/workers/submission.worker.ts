import { fork } from 'child_process';
import path from 'path';

import { SubmissionStatus } from '../../generated/prisma/enums';

import { db } from '../applications/database';
import { logger } from '../applications/logger';

import { CodeExecutionError } from '../errors/code-execution.error';

import { TestCaseInput } from '../models/test-case.model';
import { ExecutionResult } from '../models/test-result.model';

import { ProgressService } from '../services/progress.service';

import {
  cleanExecutorMessage,
  toStudentErrorMessage,
  toStudentFailureMessage,
} from '../utils/student-message';
import { gradeSubmissionCode } from '../utils/grade-exercise';

const EXECUTION_TIMEOUT_MS = 12000;

export function runSubmissionCode(
  code: string,
  functionName: string,
  parameterNames: string[],
  testCases: TestCaseInput[],
  syntaxRules: Record<string, string[]>,
): Promise<ExecutionResult[]> {
  return new Promise((resolve, reject) => {
    const child = fork(
      path.join(__dirname, '../executors/code.executor.js'),
      [],
      {
        env: { PATH: process.env.PATH },
        silent: true,
        execArgv: ['--max-old-space-size=64'],
      },
    );

    let settled = false;

    const finish = (action: () => void) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      child.kill('SIGKILL'); // harmless if it already exited
      action();
    };

    child.stdout?.on('data', (data) =>
      logger.info('[EXECUTOR STDOUT]', { output: data.toString() }),
    );
    child.stderr?.on('data', (data) =>
      logger.error('[EXECUTOR STDERR]', { output: data.toString() }),
    );

    const timeout = setTimeout(() => {
      finish(() =>
        reject(
          new CodeExecutionError(
            'Your code took too long to run. Check for an infinite loop.',
          ),
        ),
      );
    }, EXECUTION_TIMEOUT_MS);

    child.send({ code, functionName, parameterNames, testCases, syntaxRules });

    child.on(
      'message',
      (response: {
        success: boolean;
        kind?: 'student' | 'internal';
        results?: ExecutionResult[];
        error?: string;
      }) => {
        finish(() => {
          if (response.success && response.results) {
            resolve(response.results);
          } else if (response.kind === 'student') {
            reject(
              new CodeExecutionError(response.error ?? 'Execution failed'),
            );
          } else {
            reject(new Error(response.error ?? 'Execution failed'));
          }
        });
      },
    );

    child.on('error', (err) => finish(() => reject(err)));

    child.on('exit', (exitCode) =>
      finish(() =>
        reject(
          new Error(`Executor exited without a result (code ${exitCode})`),
        ),
      ),
    );
  });
}

export async function executeSubmission(submissionId: number): Promise<void> {
  try {
    await db.submission.update({
      where: { id: submissionId },
      data: { status: SubmissionStatus.RUNNING },
    });

    const submission = await db.submission.findUnique({
      where: { id: submissionId },
      include: {
        exercise: {
          include: {
            testCases: {
              where: { isPublished: true },
              orderBy: { order: 'asc' },
            },
          },
        },
      },
    });

    if (!submission) {
      logger.error(`Submission ${submissionId} not found during execution`);
      return;
    }

    const { status, results } = await gradeSubmissionCode(
      submission.code,
      submission.exercise,
      submission.exercise.testCases,
    );

    await db.testResult.deleteMany({ where: { submissionId } });
    await db.testResult.createMany({
      data: results.map((result) => ({
        submissionId,
        testCaseId: result.testCaseId,
        description: result.description,
        status: result.status,
        expected: result.expected,
        received: result.received,
        failureMessage: toStudentFailureMessage(
          result.status,
          result.failureMessage,
        ),
      })),
    });

    if (status === SubmissionStatus.PASSED) {
      await ProgressService.updateOnSubmissionPassed(
        submission.userId,
        submission.exerciseId,
      );
    }

    await db.submission.update({
      where: { id: submissionId },
      data: { status, errorMessage: null },
    });
  } catch (e) {
    await db.submission
      .update({
        where: { id: submissionId },
        data: {
          status: SubmissionStatus.ERROR,
          errorMessage: toStudentErrorMessage(e),
        },
      })
      .catch((updateErr) => {
        logger.error(
          `Failed to record error state for submission ${submissionId}`,
          updateErr,
        );
      });
  }
}
