import { useEffect, useState } from 'react';

import { fetchData } from '@/lib/fetch';

import { PassedSubmission, Submission } from '@/types';

// studentId = null means "don't fetch" (guests, admins, store not loaded)
export function usePassedSubmission(exerciseId: number, studentId: number | null) {
  const key = studentId === null ? null : `${studentId}:${exerciseId}`;

  const [state, setState] = useState<{
    key: string | null;
    passed: PassedSubmission | null;
  }>({ key: null, passed: null });

  useEffect(() => {
    if (!key) return;

    let cancelled = false;

    const load = async (): Promise<PassedSubmission | null> => {
      // 1) the latest passed submission (the list has no test results)
      const list = await fetchData<Submission[]>('/submissions', {
        exerciseId,
        status: 'PASSED',
        sortBy: 'createdAt',
        orderBy: 'desc',
        limit: 1,
      });

      const latest = list.data[0];
      if (!latest) return null;

      // 2) its detail, which includes the test results
      const detail = await fetchData<Submission>(`/submissions/${latest.id}`);

      return {
        code: detail.data.code,
        testResults: [...(detail.data.testResults ?? [])].sort(
          (a, b) => a.id - b.id,
        ),
      };
    };

    load()
      .then((passed) => {
        if (!cancelled) setState({ key, passed });
      })
      .catch(() => {
        // optional data: on failure the page just starts without it
        if (!cancelled) setState({ key, passed: null });
      });

    return () => {
      cancelled = true;
    };
  }, [key, exerciseId]);

  const ready = state.key === key;

  return {
    loaded: key === null || ready,
    passed: key !== null && ready ? state.passed : null,
  };
}
