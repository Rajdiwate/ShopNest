import { useAppSelector } from '../app/hooks';
import { selectAuthStatus, selectUser } from '../features/auth/authSlice';

export function useAuth() {
  const user = useAppSelector(selectUser);
  const status = useAppSelector(selectAuthStatus);
  return { user, status, isAuthenticated: status === 'authenticated', isAdmin: user?.role === 'admin' };
}
