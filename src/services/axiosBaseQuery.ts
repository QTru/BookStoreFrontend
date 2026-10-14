import type { BaseQueryFn } from '@reduxjs/toolkit/query';
import type { AxiosRequestConfig } from 'axios';
import api, { toApiError, type QueryValue } from './api';

export interface AxiosQueryArgs {
  url: string;
  method?: AxiosRequestConfig['method'];
  params?: Record<string, QueryValue>;
  data?: unknown;
}

/** Plain (serializable) error object stored in the Redux cache. */
export interface QueryError {
  /** HTTP status, or 0 when the server could not be reached. */
  status: number;
  message: string;
  parameter?: string;
}

/** RTK Query baseQuery that sends every request through the shared axios instance. */
export const axiosBaseQuery =
  (): BaseQueryFn<AxiosQueryArgs | string, unknown, QueryError> =>
  async (args, { signal }) => {
    const { url, method = 'GET', params, data } = typeof args === 'string' ? { url: args } : args;
    try {
      // signal: RTK Query aborts the old request when the arguments change.
      const response = await api.request({ url, method, params, data, signal });
      return { data: response.data };
    } catch (error) {
      const { status, message, parameter } = toApiError(error);
      return { error: { status, message, parameter } };
    }
  };
