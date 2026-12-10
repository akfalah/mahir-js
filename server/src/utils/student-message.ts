import { TestResultStatus } from '../../generated/prisma/enums';

import { logger } from '../applications/logger';

import { CodeExecutionError } from '../errors/code-execution.error';

const MAX_LENGTH = 200;
const GENERIC_ERROR =
  'Something went wroing while running your code. Please Try again';

// first line only, no stack trace, no server file paths
function firstLine(message: string): string {
  const line = message
    .split('\n')[0]
    .replace(/(?:[A-Za-z]:)?[\\/][^\s:()]+\.(?:js|ts)(?::\d+)*/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  return line.length > MAX_LENGTH ? `${line.slice(0, MAX_LENGTH)}...` : line;
}

// per test: wrong answers get no message (the client builds
// "Expected X, got Y"); runtime errors get a cleaned first line
export function toStudentFailureMessage(
  status: TestResultStatus,
  message: string | null,
): string | null {
  if (!message) return null;
  if (status === TestResultStatus.FAILED) return null;
  if (message.includes('expect(received)')) return null; // Jest assertion text

  return firstLine(message) || null;
}

// whole run: show our own messages, log and hide everything else
export function toStudentErrorMessage(e: unknown): string {
  if (e instanceof CodeExecutionError) return e.message;

  logger.error('Unexpected grading error', e);
  return GENERIC_ERROR;
}

export { firstLine as cleanExecutorMessage };
