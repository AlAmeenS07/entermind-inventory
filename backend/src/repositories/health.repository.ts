/**
 * Health repository
 *
 * ping() runs SELECT 1 as raw SQL: the cheapest query that proves the database really answers.
 * prisma.$connect() is not enough, because with the pg adapter the pool connects lazily.
 */

import type { PrismaClient } from '@/generated/prisma/client';
import type { IHealthRepository } from '@/interfaces/health/health.repository.interface';

export class HealthRepository implements IHealthRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async ping(): Promise<void> {
    await this.prisma.$queryRaw`SELECT 1`;
  }
}
