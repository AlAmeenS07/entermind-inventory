/**
 * Auth types
 *
 * Mirror the backend DTOs (backend/src/dtos/auth.dto.ts): update both in the same commit.
 */

export const Role = {
  CUSTOMER: 'CUSTOMER',
  ADMIN: 'ADMIN',
} as const;

export type Role = (typeof Role)[keyof typeof Role];

export type User = {
  id: string;
  email: string;
  role: Role;
  createdAt: string;
};

export type AuthResponse = {
  user: User;
  accessToken: string;
};
