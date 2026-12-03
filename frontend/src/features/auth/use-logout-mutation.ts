import { type UseMutationResult, useMutation } from '@tanstack/react-query';

import type { ApiError } from '@/lib/api-client';

import { authApi } from './auth.api';
import { endSession } from './auth.session';

export function useLogoutMutation(): UseMutationResult<null, ApiError, void> {
  return useMutation({
    mutationFn: authApi.logout,
    // Even if the server cannot be reached, the user is logged out in this browser.
    onSettled: endSession,
  });
}
