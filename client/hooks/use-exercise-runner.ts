import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { isAxiosError } from 'axios';

import api from '@/lib/api';
import { getApiErrorMessage } from '@/lib/get-api-error-message';

import { useAuthStore } from '@/stores/use-auth-store';

import {
  ApiResponse,
  Outcome,
  PassedSubmission,
  RunResult,
  Submission,
} from '@/types';

export function useExerciseRunner(
  exerciseId: number,
  initialPassed: PassedSubmission | null,
) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);

  const [passedCode, setPassedCode] = useState(initialPassed?.code ?? null);
  const [result, setResult] = useState<Outcome | null>(() =>
    initialPassed
      ? {
          source: 'passed',
          status: 'PASSED',
          errorMessage: null,
          testResults: initialPassed.testResults,
        }
      : null,
  );
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // stops the polling loop if the student leaves the page
  const activeRef = useRef(true);

  useEffect(() => {
    activeRef.current = true;

    return () => {
      activeRef.current = false;
    };
  }, []);

  const clearFeedback = () => {
    setResult(null);
    setNotice(null);
    setError(null);
  };

  // compare after fixing line endings and trimming the ends
  const normalize = (value: string) => value.replace(/\r\n/g, '\n').trim();

  const isAlreadyPassed = (code: string) =>
    passedCode !== null && normalize(passedCode) === normalize(code);

  const run = async (code: string) => {
    if (!user) {
      router.push('/sign-in');
      return;
    }

    setRunning(true);
    setNotice(null);
    setError(null);

    try {
      const res = await api.post<ApiResponse<RunResult>>('/submissions/run', {
        exerciseId,
        code,
      });

      setResult({ source: 'run', ...res.data.data });
    } catch (e) {
      setError(getApiErrorMessage(e));
    } finally {
      setRunning(false);
    }
  };

  // asks for the submission once per second, for up to 30 seconds
  const waitForGrading = async (id: number) => {
    for (let attempt = 0; attempt < 30; attempt++) {
      if (!activeRef.current) return null;

      const res = await api.get<ApiResponse<Submission>>(`/submissions/${id}`);
      const submission = res.data.data;

      if (submission.status !== 'PENDING' && submission.status !== 'RUNNING') {
        return submission;
      }

      await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    return null;
  };

  const submit = async (code: string) => {
    if (!user) {
      router.push('/sign-in');
      return;
    }

    setSubmitting(true);
    setNotice(null);
    setError(null);

    try {
      const created = await api.post<ApiResponse<Submission>>('/submissions', {
        exerciseId,
        code,
      });

      const graded = await waitForGrading(created.data.data.id);

      if (!graded) {
        setNotice(
          'Your code was saved, but grading is taking longer than expected. Check Submission History in a moment.',
        );
        return;
      }

      if (graded.status === 'PASSED') setPassedCode(code);

      setResult({
        source: 'submit',
        status: graded.status,
        errorMessage: graded.errorMessage,
        testResults: [...(graded.testResults ?? [])].sort(
          (a, b) => a.id - b.id,
        ),
      });
    } catch (e) {
      if (isAxiosError(e) && e.response?.status === 409) {
        setPassedCode(code);
        setNotice(getApiErrorMessage(e));
      } else {
        setError(getApiErrorMessage(e));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return {
    result,
    notice,
    error,
    running,
    submitting,
    run,
    submit,
    clearFeedback,
    isAlreadyPassed,
  };
}
