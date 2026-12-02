import type { AuthResponse, UserResponse } from '@/dtos/auth.dto';
import type { LoginRequest, RegisterRequest } from '@/schemas/auth.schema';

// Everything the controller needs to answer: the JSON body plus the cookie to set.
export type AuthSession = {
  response: AuthResponse;
  refreshToken: { token: string; expiresAt: Date };
};

export interface IAuthService {
  register(input: RegisterRequest): Promise<AuthSession>;
  login(input: LoginRequest): Promise<AuthSession>;
  // Returns a new access token; the refresh token itself is unchanged.
  refresh(refreshToken: string | undefined): Promise<AuthResponse>;
  // Safe to call twice or with no token.
  logout(refreshToken: string | undefined): Promise<void>;
  getCurrentUser(userId: string): Promise<UserResponse>;
}
