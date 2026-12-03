import type { AuthResponse, UserResponse } from '@/dtos/auth.dto';
import type { Role } from '@/generated/prisma/client';
import type { LoginRequest, RegisterRequest } from '@/schemas/auth.schema';

// Everything the controller needs to answer: the JSON body plus the cookie to set.
export type AuthSession = {
  response: AuthResponse;
  refreshToken: { token: string; expiresAt: Date };
};

export interface IAuthService {
  register(input: RegisterRequest): Promise<AuthSession>;
  // Only users with this role can sign in through the calling endpoint.
  login(input: LoginRequest, role: Role): Promise<AuthSession>;
  // Returns a new access token; the refresh token itself is unchanged.
  refresh(refreshToken: string | undefined): Promise<AuthResponse>;
  // Safe to call twice or with no token.
  logout(refreshToken: string | undefined): Promise<void>;
  getCurrentUser(userId: string): Promise<UserResponse>;
}
