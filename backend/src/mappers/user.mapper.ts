/**
 * User mapper
 *
 * The only way a user leaves the API: it picks safe fields, so passwordHash can never leak.
 */

import type { UserResponse } from '@/dtos/auth.dto';
import type { User } from '@/generated/prisma/client';

export function toUserResponse(user: User): UserResponse {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
  };
}
