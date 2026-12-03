import { queryClient } from '@/app/query-client.config';
import { setAuthHandlers } from '@/lib/api-client';

import { authApi } from './auth.api';
import { useAuthStore } from './auth.store';

let refreshInFlight: Promise<string | null> | null = null;

// Asks the API for a new access token using the refresh cookie. Calls made while one is running
// share it, so several expired requests (or React's double start-up) trigger only one refresh.
export function refreshSession(): Promise<string | null> {
  refreshInFlight ??= authApi
    .refresh()
    .then(
      (session) => {
        useAuthStore.getState().setSession(session);
        return session.accessToken;
      },
      () => {
        useAuthStore.getState().clearSession();
        return null;
      },
    )
    .finally(() => {
      refreshInFlight = null;
    });
  return refreshInFlight;
}

// Forgets the user and every cached server response, so the next user starts clean.
export function endSession(): void {
  useAuthStore.getState().clearSession();
  queryClient.clear();
}

// Called once at startup, before the first request.
export function connectAuthToApiClient(): void {
  setAuthHandlers({
    getAccessToken: () => useAuthStore.getState().accessToken,
    refreshSession,
    onSessionExpired: endSession,
  });
}
