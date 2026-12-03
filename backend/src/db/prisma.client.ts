import { PrismaPg } from '@prisma/adapter-pg';

import { env } from '@/config/env.config';
import { PrismaClient } from '@/generated/prisma/client';

// One client (and so one connection pool) for the whole process.
// The pg adapter sends and reads dates as UTC clock text without an offset. Every connection runs
// in UTC, so PostgreSQL reads that text correctly and dates written by Prisma agree with now().
const adapter = new PrismaPg({ connectionString: env.DATABASE_URL, options: '-c TimeZone=UTC' });

export const prisma = new PrismaClient({ adapter });

// Called on shutdown so open database connections are closed cleanly.
export async function disconnectDatabase(): Promise<void> {
  await prisma.$disconnect();
}
