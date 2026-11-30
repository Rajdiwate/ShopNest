import { api } from './api';
import type { Role, User } from '../types';

export const usersApi = api.injectEndpoints({
  endpoints: (build) => ({
    getUsers: build.query<User[], void>({
      query: () => '/admin/users',
      transformResponse: (response: { users: User[] }) => response.users,
      providesTags: ['Users'],
    }),
    updateUserRole: build.mutation<User, { id: string; role: Role }>({
      query: ({ id, role }) => ({ url: `/admin/user/${id}`, method: 'PUT', body: { role } }),
      transformResponse: (response: { user: User }) => response.user,
      async onQueryStarted({ id, role }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          usersApi.util.updateQueryData('getUsers', undefined, (users) => {
            const user = users.find((u) => u._id === id);
            if (user) user.role = role;
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
    }),
    deleteUser: build.mutation<void, string>({
      query: (id) => ({ url: `/admin/user/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Users'],
    }),
  }),
});

export const { useGetUsersQuery, useUpdateUserRoleMutation, useDeleteUserMutation } = usersApi;
