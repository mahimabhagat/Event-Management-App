import axios from 'axios';
import type { ApiError } from '../types';

const SERVER_DOWN = "Can't reach the server. Is the API running?";

export function toApiError(err: unknown): ApiError {
  if (!axios.isAxiosError(err)) {
    return { message: err instanceof Error ? err.message : 'Something went wrong', fields: {} };
  }

  const { response } = err;
  if (!response) return { message: SERVER_DOWN, fields: {} };

  const body = response.data as { error?: string; fields?: Record<string, string> } | string | undefined;
  // the vite proxy answers with an empty 5xx when the API isn't running
  if (typeof body !== 'object' || body === null) {
    return { status: response.status, message: response.status >= 500 ? SERVER_DOWN : err.message, fields: {} };
  }

  return {
    status: response.status,
    message: body.error ?? `Request failed (${response.status})`,
    fields: body.fields ?? {},
  };
}
