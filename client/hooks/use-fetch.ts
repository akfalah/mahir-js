import { useEffect, useState } from 'react';

import { ApiResponse, FetchParams } from '@/types';

import { fetchData } from '@/lib/fetch';

type State<T> = {
  key: string | null;
  response: ApiResponse<T> | null;
  error: string | null;
};

export function useFetch<T>(
  path: string,
  params?: FetchParams,
  {
    enabled = true,
    keepPrevious = false,
  }: { enabled?: boolean; keepPrevious?: boolean } = {},
) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<State<T>>({
    key: null,
    response: null,
    error: null,
  });

  // one string that identifies this request; the effect only re-runs when it changes
  const key = enabled ? JSON.stringify([path, params ?? null, attempt]) : null;

  useEffect(() => {
    if (!key) return;

    let cancelled = false;

    const [requestPath, requestParams] = JSON.parse(key) as [
      string,
      FetchParams | null,
      number,
    ];

    fetchData<T>(requestPath, requestParams ?? undefined)
      .then((response) => {
        if (!cancelled) setState({ key, response, error: null });
      })
      .catch((e: Error) => {
        if (!cancelled) setState({ key, response: null, error: e.message });
      });

    return () => {
      cancelled = true;
    };
  }, [key]);

  // the stored result only counts if it belongs to the current request
  const settled = state.key === key;

  // keepPrevious: while a new request loads, keep showing the last response
  const shown = settled || keepPrevious ? state.response : null;

  return {
    data: shown?.data ?? null,
    pagination: shown?.pagination ?? null,
    loading: key !== null && !settled,
    error: settled ? state.error : null,
    retry: () => setAttempt((n) => n + 1),
  };
}
