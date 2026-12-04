/**
 * User repository interface
 *
 * Finds and creates users.
 */

import type { Role, User } from '@/generated/prisma/client';

export type CreateUserData = {
  email: string;
  passwordHash: string;
  role: Role;
};

export interface IUserRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  create(data: CreateUserData): Promise<User>;
}
