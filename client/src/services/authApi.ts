import { api } from './api';
import type { User } from '../types';
import { setSessionHint } from '../lib/session';

type UserResponse = { success: boolean; user: User };
const toUser = (response: UserResponse) => response.user;

/** A new person may be signed in now: drop anything cached for the previous one. */
async function refreshUserData(_: unknown, { dispatch, queryFulfilled }: { dispatch: (action: unknown) => unknown; queryFulfilled: Promise<unknown> }) {
  try {
    await queryFulfilled;
    dispatch(api.util.invalidateTags(['Cart', 'Orders', 'Order', 'AdminOrders', 'Users']));
  } catch {
    // The form shows the error.
  }
}

export const authApi = api.injectEndpoints({
  endpoints: (build) => ({
    getMe: build.query<User, void>({
      query: () => '/me',
      transformResponse: toUser,
      providesTags: ['Me'],
    }),
    login: build.mutation<User, { email: string; password: string }>({
      query: (body) => ({ url: '/login', method: 'POST', body }),
      transformResponse: toUser,
      onQueryStarted: refreshUserData,
    }),
    register: build.mutation<User, FormData>({
      query: (body) => ({ url: '/register', method: 'POST', body }),
      transformResponse: toUser,
      onQueryStarted: refreshUserData,
    }),
    logout: build.mutation<void, void>({
      query: () => '/logout',
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
        } finally {
          // Sign out locally even if the server call failed, and drop every cached response.
          setSessionHint(false);
          dispatch(api.util.resetApiState());
        }
      },
    }),
    forgotPassword: build.mutation<{ message: string }, { email: string }>({
      query: (body) => ({ url: '/password/forgot', method: 'POST', body }),
    }),
    resetPassword: build.mutation<User, { token: string; password: string; confirmPassword: string }>({
      query: ({ token, ...body }) => ({ url: `/password/reset/${token}`, method: 'PUT', body }),
      transformResponse: toUser,
      onQueryStarted: refreshUserData,
    }),
    changePassword: build.mutation<User, { oldPassword: string; newPassword: string; confirmPassword: string }>({
      query: (body) => ({ url: '/password/update', method: 'PUT', body }),
      transformResponse: toUser,
    }),
    updateProfile: build.mutation<User, FormData>({
      query: (body) => ({ url: '/me/update', method: 'PUT', body }),
      transformResponse: toUser,
    }),
  }),
});

export const {
  useGetMeQuery,
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useChangePasswordMutation,
  useUpdateProfileMutation,
} = authApi;
