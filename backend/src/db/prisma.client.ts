/**
 * Prisma client
 *
 * One client (and so one connection pool) for the whole process.
 * Every connection runs in UTC: the pg adapter sends dates as UTC text without an offset,
 * so PostgreSQL reads them correctly and dates written by Prisma agree with now().
 * disconnectDatabase() closes the connections cleanly on shutdown.
 */

import { PrismaPg } from '@prisma/adapter-pg';

import { env } from '@/config/env.config';
import { PrismaClient } from '@/generated/prisma/client';

const adapter = new PrismaPg({ connectionString: env.DATABASE_URL, options: '-c TimeZone=UTC' });

export const prisma = new PrismaClient({ adapter });

export async function disconnectDatabase(): Promise<void> {
  await prisma.$disconnect();
}
