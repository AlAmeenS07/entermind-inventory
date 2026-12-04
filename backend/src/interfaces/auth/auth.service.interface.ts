/**
 * Auth service interface
 *
 * - AuthSession: everything the controller needs to answer, the JSON body plus the refresh cookie.
 * - login: only users with the given role can sign in through the calling endpoint.
 * - refresh: returns a new access token; the refresh token itself stays the same.
 * - logout: safe to call twice or with no token.
 */

import type { AuthResponse, UserResponse } from '@/dtos/auth.dto';
import type { Role } from '@/generated/prisma/client';
import type { LoginRequest, RegisterRequest } from '@/schemas/auth.schema';

export type AuthSession = {
  response: AuthResponse;
  refreshToken: { token: string; expiresAt: Date };
};

export interface IAuthService {
  register(input: RegisterRequest): Promise<AuthSession>;
  login(input: LoginRequest, role: Role): Promise<AuthSession>;
  refresh(refreshToken: string | undefined): Promise<AuthResponse>;
  logout(refreshToken: string | undefined): Promise<void>;
  getCurrentUser(userId: string): Promise<UserResponse>;
}
