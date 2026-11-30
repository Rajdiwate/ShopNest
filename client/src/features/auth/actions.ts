import { createAction } from '@reduxjs/toolkit';

/** The refresh token was rejected: the person is signed out. */
export const sessionExpired = createAction('auth/sessionExpired');
