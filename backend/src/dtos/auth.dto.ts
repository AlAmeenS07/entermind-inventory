import type { Role } from '@/generated/prisma/client';

// What the client may see about a user: never the password hash.
export type UserResponse = {
  id: string;
  email: string;
  role: Role;
  createdAt: string;
};

// Body of register, login and refresh. The refresh token travels only in its httpOnly cookie.
export type AuthResponse = {
  user: UserResponse;
  accessToken: string;
};
