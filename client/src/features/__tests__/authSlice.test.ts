import { describe, expect, it } from 'vitest';
import reducer from '../auth/authSlice';
import { sessionExpired } from '../auth/actions';
import type { User } from '../../types';

const user: User = {
  _id: '1',
  name: 'Asha',
  email: 'asha@example.com',
  role: 'user',
  createdAt: '2026-01-01',
  updatedAt: '2026-01-01',
};

describe('authSlice', () => {
  it('signs out when the session expires', () => {
    const state = reducer({ user, status: 'authenticated' }, sessionExpired());
    expect(state).toEqual({ user: null, status: 'anonymous' });
  });
});
