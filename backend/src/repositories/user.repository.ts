/**
 * User repository
 *
 * Finds users by email or id and creates new ones.
 */

import type { PrismaClient, User } from '@/generated/prisma/client';
import type { CreateUserData, IUserRepository } from '@/interfaces/user/user.repository.interface';

export class UserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  create(data: CreateUserData): Promise<User> {
    return this.prisma.user.create({ data });
  }
}
