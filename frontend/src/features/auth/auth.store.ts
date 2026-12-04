/**
 * Auth store
 *
 * The signed-in user and access token (Zustand).
 * - LOADING lasts until the first refresh attempt answers; guards wait instead of redirecting.
 * - The access token is kept in memory only (no persist): a page reload drops it, and the
 *   refresh cookie gets a new one.
 */

import { create } from 'zustand';

import type { AuthResponse, User } from './auth.types';

export const AuthStatus = {
  LOADING: 'LOADING',
  AUTHENTICATED: 'AUTHENTICATED',
  ANONYMOUS: 'ANONYMOUS',
} as const;

export type AuthStatus = (typeof AuthStatus)[keyof typeof AuthStatus];

type AuthState = {
  status: AuthStatus;
  user: User | null;
  accessToken: string | null;
  setSession: (session: AuthResponse) => void;
  clearSession: () => void;
};

export const useAuthStore = create<AuthState>()((set) => ({
  status: AuthStatus.LOADING,
  user: null,
  accessToken: null,
  setSession: ({ user, accessToken }) =>
    set({ status: AuthStatus.AUTHENTICATED, user, accessToken }),
  clearSession: () => set({ status: AuthStatus.ANONYMOUS, user: null, accessToken: null }),
}));
