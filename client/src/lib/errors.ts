import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import type { SerializedError } from '@reduxjs/toolkit';

/** A readable message from an RTK Query error: the API's `message`, or a fallback. */
export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (!error || typeof error !== 'object') return fallback;
  if ('status' in error) {
    const e = error as FetchBaseQueryError;
    if (e.status === 'FETCH_ERROR') return "Can't reach the server. Check your connection and try again.";
    const data = e.data as { message?: unknown } | undefined;
    if (data && typeof data.message === 'string' && data.message) return data.message;
    return fallback;
  }
  const message = (error as SerializedError).message;
  return message || fallback;
}

export const isStatus = (error: unknown, status: number) =>
  !!error && typeof error === 'object' && 'status' in error && (error as FetchBaseQueryError).status === status;
