/**
 * Require-role guard
 *
 * Runs inside RequireAuth. A signed-in user with another role is sent to their own home page.
 */

import { Navigate, Outlet } from 'react-router';

import { ROLE_HOME } from '@/constants/routes.constants';
import { useAuthStore } from '@/features/auth/auth.store';
import type { Role } from '@/features/auth/auth.types';

type RequireRoleProps = {
  role: Role;
};

export function RequireRole({ role }: RequireRoleProps): React.JSX.Element | null {
  const userRole = useAuthStore((state) => state.user?.role);

  if (!userRole) {
    return null;
  }
  if (userRole !== role) {
    return <Navigate to={ROLE_HOME[userRole]} replace />;
  }
  return <Outlet />;
}
