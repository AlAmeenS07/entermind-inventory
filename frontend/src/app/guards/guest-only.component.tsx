/**
 * Guest-only guard
 *
 * Wraps the sign-in and register pages. Once signed in (also right after a successful login),
 * the user goes back to the page they first asked for, or to their role's home page.
 */

import { Navigate, Outlet, useLocation } from 'react-router';

import { ROLE_HOME } from '@/constants/routes.constants';
import { AuthStatus, useAuthStore } from '@/features/auth/auth.store';

import { readRedirectTarget } from './redirect-state';

export function GuestOnly(): React.JSX.Element | null {
  const status = useAuthStore((state) => state.status);
  const role = useAuthStore((state) => state.user?.role);
  const location = useLocation();

  if (status === AuthStatus.LOADING) {
    return null;
  }
  if (status === AuthStatus.AUTHENTICATED && role) {
    return <Navigate to={readRedirectTarget(location.state) ?? ROLE_HOME[role]} replace />;
  }
  return <Outlet />;
}
