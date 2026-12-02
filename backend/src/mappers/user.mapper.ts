import type { UserResponse } from '@/dtos/auth.dto';
import type { User } from '@/generated/prisma/client';

// The only way a user leaves the API: picks safe fields, so passwordHash can never leak.
export function toUserResponse(user: User): UserResponse {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
  };
}
