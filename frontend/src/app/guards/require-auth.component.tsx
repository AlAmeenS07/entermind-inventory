/**
 * Require-auth guard
 *
 * Sends anonymous visitors to the given sign-in page (customer or admin) and remembers where
 * they were going. While the session is still being restored from the refresh cookie, it
 * renders nothing and decides once that answers.
 * Guards are for UX only: the API checks the token and role on every request.
 */

import { Navigate, Outlet, useLocation } from 'react-router';

import { AuthStatus, useAuthStore } from '@/features/auth/auth.store';

import type { RedirectState } from './redirect-state';

type RequireAuthProps = {
  loginPath: string;
};

export function RequireAuth({ loginPath }: RequireAuthProps): React.JSX.Element | null {
  const status = useAuthStore((state) => state.status);
  const location = useLocation();

  if (status === AuthStatus.LOADING) {
    return null;
  }
  if (status === AuthStatus.ANONYMOUS) {
    const state: RedirectState = { from: location.pathname + location.search };
    return <Navigate to={loginPath} replace state={state} />;
  }
  return <Outlet />;
}
