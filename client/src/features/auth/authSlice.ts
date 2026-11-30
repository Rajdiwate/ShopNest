import { createSlice, isAnyOf } from '@reduxjs/toolkit';
import { authApi } from '../../services/authApi';
import { hasSessionHint, setSessionHint } from '../../lib/session';
import { sessionExpired } from './actions';
import type { User } from '../../types';

/** unknown: still asking the API who is signed in. */
export type AuthStatus = 'unknown' | 'authenticated' | 'anonymous';

export interface AuthState {
  user: User | null;
  status: AuthStatus;
}

const initialState = (): AuthState => ({
  user: null,
  status: hasSessionHint() ? 'unknown' : 'anonymous',
});

const signedIn = isAnyOf(
  authApi.endpoints.getMe.matchFulfilled,
  authApi.endpoints.login.matchFulfilled,
  authApi.endpoints.register.matchFulfilled,
  authApi.endpoints.resetPassword.matchFulfilled,
  authApi.endpoints.changePassword.matchFulfilled,
  authApi.endpoints.updateProfile.matchFulfilled,
);

const signedOut = isAnyOf(
  sessionExpired,
  authApi.endpoints.getMe.matchRejected,
  authApi.endpoints.logout.matchFulfilled,
  authApi.endpoints.logout.matchRejected,
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addMatcher(signedIn, (state, action) => {
        state.user = action.payload;
        state.status = 'authenticated';
        setSessionHint(true);
      })
      .addMatcher(signedOut, (state, action) => {
        // A /me call cancelled by a newer one is not a sign-out.
        if (authApi.endpoints.getMe.matchRejected(action) && action.meta.condition) return;
        state.user = null;
        state.status = 'anonymous';
        setSessionHint(false);
      });
  },
  selectors: {
    selectUser: (state) => state.user,
    selectAuthStatus: (state) => state.status,
    selectIsAdmin: (state) => state.user?.role === 'admin',
  },
});

export const { selectUser, selectAuthStatus, selectIsAdmin } = authSlice.selectors;
export default authSlice.reducer;
