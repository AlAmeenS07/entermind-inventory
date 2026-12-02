import { prisma } from '@/db/prisma.client';

export const healthRepository = {
  // Raw SQL: the cheapest query that proves the database really answers.
  // prisma.$connect() is not enough: with the pg adapter the pool connects lazily.
  async ping(): Promise<void> {
    await prisma.$queryRaw`SELECT 1`;
  },
};
