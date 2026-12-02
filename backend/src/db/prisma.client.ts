import { PrismaPg } from '@prisma/adapter-pg';

import { env } from '@/config/env.config';
import { PrismaClient } from '@/generated/prisma/client';

// One client (and so one connection pool) for the whole process.
const adapter = new PrismaPg({ connectionString: env.DATABASE_URL });

export const prisma = new PrismaClient({ adapter });

export async function disconnectDatabase(): Promise<void> {
  await prisma.$disconnect();
}
