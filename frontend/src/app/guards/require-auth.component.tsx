import { Navigate, Outlet, useLocation } from 'react-router';

import { AuthStatus, useAuthStore } from '@/features/auth/auth.store';

import type { RedirectState } from './redirect-state';

type RequireAuthProps = {
  // Where anonymous visitors go: the customer or the admin sign-in page.
  loginPath: string;
};

// Guards are for UX only: the API checks the token and role on every request.
export function RequireAuth({ loginPath }: RequireAuthProps): React.JSX.Element | null {
  const status = useAuthStore((state) => state.status);
  const location = useLocation();

  if (status === AuthStatus.LOADING) {
    // The session is still being restored from the refresh cookie: decide once it answers.
    return null;
  }
  if (status === AuthStatus.ANONYMOUS) {
    const state: RedirectState = { from: location.pathname + location.search };
    return <Navigate to={loginPath} replace state={state} />;
  }
  return <Outlet />;
}
