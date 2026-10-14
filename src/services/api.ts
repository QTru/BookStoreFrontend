import { API_BASE_URL } from '@/config/env';

/** Error returned by the backend (Spring ProblemDetail) or a network failure. */
export class ApiError extends Error {
  readonly status: number;
  readonly parameter?: string;

  constructor(message: string, status: number, parameter?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.parameter = parameter;
  }
}

type QueryValue = string | number | boolean | null | undefined | (string | number)[];

function buildUrl(path: string, query?: Record<string, QueryValue>): string {
  const url = new URL(path, API_BASE_URL);
  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value === null || value === undefined || value === '' || value === false) return;
    if (Array.isArray(value)) {
      if (value.length > 0) url.searchParams.set(key, value.join(','));
    } else {
      url.searchParams.set(key, String(value));
    }
  });
  return url.toString();
}

export async function apiGet<T>(path: string, query?: Record<string, QueryValue>, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), { headers: { Accept: 'application/json' }, signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new ApiError('Cannot reach the server. Please check your connection and try again.', 0);
  }

  if (!response.ok) {
    const problem = await response.json().catch(() => null);
    throw new ApiError(problem?.detail ?? `Request failed (${response.status})`, response.status, problem?.parameter);
  }
  return response.json() as Promise<T>;
}
