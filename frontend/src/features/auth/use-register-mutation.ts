/**
 * useRegisterMutation
 *
 * Registering also logs the customer in (the API returns a session).
 */

import { type UseMutationResult, useMutation } from '@tanstack/react-query';

import type { ApiError } from '@/lib/api-client';

import { authApi } from './auth.api';
import type { RegisterFormValues } from './auth.schema';
import { useAuthStore } from './auth.store';
import type { AuthResponse } from './auth.types';

export function useRegisterMutation(): UseMutationResult<
  AuthResponse,
  ApiError,
  RegisterFormValues
> {
  const setSession = useAuthStore((state) => state.setSession);
  return useMutation({ mutationFn: authApi.register, onSuccess: setSession });
}
