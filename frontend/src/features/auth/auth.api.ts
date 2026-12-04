/**
 * Auth API
 *
 * Calls to the auth endpoints.
 * - register sends only email and password (confirmPassword is a form-only field).
 * - refresh and logout use the httpOnly cookie: the browser sends it, this code never sees it.
 */

import { API_PATHS } from '@/constants/api.constants';
import { apiPost } from '@/lib/api-client';

import type { LoginFormValues, RegisterFormValues } from './auth.schema';
import type { AuthResponse } from './auth.types';

export const authApi = {
  login(values: LoginFormValues): Promise<AuthResponse> {
    return apiPost<AuthResponse>(API_PATHS.AUTH_LOGIN, values);
  },
  adminLogin(values: LoginFormValues): Promise<AuthResponse> {
    return apiPost<AuthResponse>(API_PATHS.AUTH_ADMIN_LOGIN, values);
  },
  register({ email, password }: RegisterFormValues): Promise<AuthResponse> {
    return apiPost<AuthResponse>(API_PATHS.AUTH_REGISTER, { email, password });
  },
  refresh(): Promise<AuthResponse> {
    return apiPost<AuthResponse>(API_PATHS.AUTH_REFRESH);
  },
  logout(): Promise<null> {
    return apiPost<null>(API_PATHS.AUTH_LOGOUT);
  },
};
