import { useEffect, useState } from 'react';
import { ApiError } from '@/services/api';

interface ResourceResult<T> {
  key: string;
  data: T | null;
  error: ApiError | Error | null;
}

/**
 * Loads one resource and reloads whenever `key` changes. Older requests are aborted,
 * so a slow response can never overwrite a newer one. retry() re-sends the same request.
 */
export function useApiResource<T>(key: string, fetcher: (signal: AbortSignal) => Promise<T>) {
  const [attempt, setAttempt] = useState(0);
  const requestKey = `${key}#${attempt}`;
  const [result, setResult] = useState<ResourceResult<T> | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetcher(controller.signal)
      .then((data) => setResult({ key: requestKey, data, error: null }))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setResult({ key: requestKey, data: null, error: error instanceof Error ? error : new Error('Request failed') });
      });
    return () => controller.abort();
    // The fetcher is recreated on every render; requestKey is what identifies the request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey]);

  const current = result?.key === requestKey ? result : null;
  return {
    data: current?.data ?? null,
    loading: current === null,
    error: current?.error ?? null,
    /** HTTP status of the error (0 = network error), or null. */
    errorStatus: current?.error instanceof ApiError ? current.error.status : current?.error ? 0 : null,
    retry: () => setAttempt((n) => n + 1),
  };
}
