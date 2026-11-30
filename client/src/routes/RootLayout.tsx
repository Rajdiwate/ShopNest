import { Outlet, ScrollRestoration } from 'react-router';
import { Notifier } from '../components/organisms/Notifier';
import { useGetMeQuery } from '../services/authApi';
import { useAuth } from '../hooks/useAuth';

/** Asks the API who is signed in (when this browser has had a session) and hosts the toasts. */
export function RootLayout() {
  const { status } = useAuth();
  useGetMeQuery(undefined, { skip: status !== 'unknown' });
  return (
    <>
      <ScrollRestoration />
      <Outlet />
      <Notifier />
    </>
  );
}
