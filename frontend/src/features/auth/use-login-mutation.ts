/**
 * useLoginMutation
 *
 * Each role has its own login endpoint; the server refuses the other role as invalid
 * credentials. On success the session is stored.
 */

import { type UseMutationResult, useMutation } from '@tanstack/react-query';

import type { ApiError } from '@/lib/api-client';

import { authApi } from './auth.api';
import type { LoginFormValues } from './auth.schema';
import { useAuthStore } from './auth.store';
import { type AuthResponse, Role } from './auth.types';

const LOGIN_BY_ROLE: Record<Role, (values: LoginFormValues) => Promise<AuthResponse>> = {
  [Role.CUSTOMER]: authApi.login,
  [Role.ADMIN]: authApi.adminLogin,
};

export function useLoginMutation(
  role: Role,
): UseMutationResult<AuthResponse, ApiError, LoginFormValues> {
  const setSession = useAuthStore((state) => state.setSession);

  return useMutation({
    mutationFn: LOGIN_BY_ROLE[role],
    onSuccess: setSession,
  });
}
