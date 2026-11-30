import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { sessionExpired } from '../features/auth/actions';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL ?? '/api',
  credentials: 'include',
});

// Calls that must not trigger a token refresh when they answer 401.
const NO_REFRESH = ['/login', '/register', '/refreshToken', '/password/forgot', '/password/reset'];

let refreshing: Promise<boolean> | null = null;

/**
 * The access token lives 15 minutes. When a call answers 401, refresh once (shared by every call
 * that failed at the same time, since the refresh token rotates) and retry. If the refresh
 * fails, the session is over.
 */
const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  let result = await rawBaseQuery(args, api, extraOptions);
  const url = typeof args === 'string' ? args : args.url;

  if (result.error?.status === 401 && !NO_REFRESH.some((path) => url.startsWith(path))) {
    refreshing ??= Promise.resolve(rawBaseQuery({ url: '/refreshToken', method: 'POST' }, api, extraOptions))
      .then((refresh) => !refresh.error)
      .finally(() => {
        refreshing = null;
      });

    if (await refreshing) {
      result = await rawBaseQuery(args, api, extraOptions);
    } else {
      api.dispatch(sessionExpired());
    }
  }
  return result;
};

export const api = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Me', 'Product', 'Products', 'Categories', 'Cart', 'Order', 'Orders', 'AdminOrders', 'Users', 'Reviews'],
  endpoints: () => ({}),
});
