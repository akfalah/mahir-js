import { TestResultStatus } from '../generated/prisma/enums';

import { CodeExecutionError } from '../src/errors/code-execution.error';
import { runSubmissionCode } from '../src/workers/submission.worker';

const baseTestCases = [
  {
    id: 1,
    description: 'should return true for age 18',
    input: { age: 18 },
    expected: { result: true },
  },
  {
    id: 2,
    description: 'should return false for age 17',
    input: { age: 17 },
    expected: { result: false },
  },
];

// problems the student caused before any test runs (syntax rules, syntax
// errors, blocked code, timeouts) reject with a CodeExecutionError
async function expectStudentError(promise: Promise<unknown>, message: string) {
  const error = await promise.then(
    () => null,
    (e: unknown) => e,
  );

  expect(error).toBeInstanceOf(CodeExecutionError);
  expect((error as Error).message).toContain(message);
}

describe('AGS executor and syntax checker', () => {
  it('runs body-only code by wrapping it with the target function', async () => {
    const results = await runSubmissionCode(
      'if (age >= 18) { return true; } return false;',
      'isAdult',
      ['age'],
      baseTestCases,
      { required: ['IfStatement'], forbidden: [] },
    );

    expect(results).toHaveLength(2);
    expect(
      results.every((result) => result.status === TestResultStatus.PASSED),
    ).toBe(true);
    expect(results[0]).toMatchObject({ expected: 'true', received: 'true' });
  });

  it('runs full function declarations', async () => {
    const results = await runSubmissionCode(
      'function isAdult(age) { return age >= 18; }',
      'isAdult',
      ['age'],
      baseTestCases,
      { required: ['FunctionDeclaration'], forbidden: [] },
    );

    expect(
      results.every((result) => result.status === TestResultStatus.PASSED),
    ).toBe(true);
  });

  it('runs arrow function submissions', async () => {
    const results = await runSubmissionCode(
      'const isAdult = (age) => age >= 18;',
      'isAdult',
      ['age'],
      baseTestCases,
      {
        required: ['ArrowFunctionExpression'],
        forbidden: ['FunctionDeclaration'],
      },
    );

    expect(
      results.every((result) => result.status === TestResultStatus.PASSED),
    ).toBe(true);
  });

  it('returns FAILED with expected and received values for wrong logic', async () => {
    const results = await runSubmissionCode(
      'if (age > 18) { return true; } return false;',
      'isAdult',
      ['age'],
      baseTestCases,
      { required: ['IfStatement'], forbidden: [] },
    );

    expect(results[0]).toMatchObject({
      status: TestResultStatus.FAILED,
      expected: 'true',
      received: 'false',
      // a wrong answer has no message: the client builds
      // "Expected true, got false" from expected and received
      failureMessage: null,
    });
    expect(results[1].status).toBe(TestResultStatus.PASSED);
  });

  it('returns a short, clean message when the student code throws', async () => {
    const results = await runSubmissionCode(
      'return missingVariable >= 18;',
      'isAdult',
      ['age'],
      baseTestCases,
      { required: [], forbidden: [] },
    );

    expect(results[0].status).toBe(TestResultStatus.FAILED);
    expect(results[0].received).toBeNull();
    expect(results[0].failureMessage).toContain(
      'ReferenceError: missingVariable is not defined',
    );
    // first line only: no stack trace, no server file paths
    expect(results[0].failureMessage).not.toContain('\n');
    expect(results[0].failureMessage).not.toMatch(/node_modules|\.js:\d+/);
  });

  it('rejects when required syntax is missing', async () => {
    await expectStudentError(
      runSubmissionCode(
        'return age >= 18;',
        'isAdult',
        ['age'],
        baseTestCases,
        {
          required: ['IfStatement'],
          forbidden: [],
        },
      ),
      'You must use',
    );
  });

  it('rejects when forbidden syntax is used', async () => {
    await expectStudentError(
      runSubmissionCode(
        'for (let i = 0; i < 1; i++) {} return age >= 18;',
        'isAdult',
        ['age'],
        baseTestCases,
        { required: [], forbidden: ['ForStatement'] },
      ),
      'not allowed',
    );
  });

  it('rejects JavaScript syntax errors', async () => {
    await expectStudentError(
      runSubmissionCode(
        'if (age >= 18) { return true;',
        'isAdult',
        ['age'],
        baseTestCases,
        { required: ['IfStatement'], forbidden: [] },
      ),
      'Syntax error',
    );
  });

  it('rejects code that is not the function this exercise asks for', async () => {
    await expectStudentError(
      runSubmissionCode(
        'function somethingElse(age) { return age >= 18; }',
        'isAdult',
        ['age'],
        baseTestCases,
        { required: [], forbidden: [] },
      ),
      'must define a function named "isAdult"',
    );
  });

  it('blocks dangerous modules through require', async () => {
    await expectStudentError(
      runSubmissionCode(
        "const fs = require('fs'); return age >= 18;",
        'isAdult',
        ['age'],
        baseTestCases,
        { required: [], forbidden: [] },
      ),
      "Module 'fs' is not allowed",
    );
  });

  it('blocks process global access', async () => {
    await expectStudentError(
      runSubmissionCode(
        'const env = process.env; return age >= 18;',
        'isAdult',
        ['age'],
        baseTestCases,
        { required: [], forbidden: [] },
      ),
      "'process' is not allowed",
    );
  });

  it('stops infinite loops with a clear message', async () => {
    await expectStudentError(
      runSubmissionCode(
        'while (true) {} return age >= 18;',
        'isAdult',
        ['age'],
        baseTestCases,
        { required: [], forbidden: [] },
      ),
      'took too long',
    );
  }, 20000);
});
