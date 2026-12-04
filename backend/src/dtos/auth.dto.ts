/**
 * Auth DTOs
 *
 * What the client may see about a user (never the password hash), and the body of
 * register, login and refresh. The refresh token travels only in its httpOnly cookie.
 */

import type { Role } from '@/generated/prisma/client';

export type UserResponse = {
  id: string;
  email: string;
  role: Role;
  createdAt: string;
};

export type AuthResponse = {
  user: UserResponse;
  accessToken: string;
};
