// Starter data for local development: `npm run db:seed`.
// Idempotent: running it again creates no duplicates and never touches existing stock.
import { hash } from 'bcryptjs';
import { z } from 'zod';

import { BCRYPT_SALT_ROUNDS } from '@/constants/auth.constants';
import { disconnectDatabase, prisma } from '@/db/prisma.client';
import { Role } from '@/generated/prisma/client';
import { logger } from '@/utils/logger.util';

const MIN_PASSWORD_LENGTH = 8;

// Seed-only settings: kept out of env.config.ts so the API server never requires them.
const seedEnvSchema = z.object({
  SEED_ADMIN_EMAIL: z.email().transform((email) => email.toLowerCase()),
  SEED_ADMIN_PASSWORD: z.string().min(MIN_PASSWORD_LENGTH),
  SEED_CUSTOMER_PASSWORD: z.string().min(MIN_PASSWORD_LENGTH),
});

const CUSTOMER_EMAILS = ['customer1@example.com', 'customer2@example.com'];

// Fixed ids make the upsert idempotent (product names are not unique). Prices are in paise.
const PRODUCTS = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    name: 'Wireless Mouse',
    priceMinor: 79900,
    totalQuantity: 25,
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    name: 'Mechanical Keyboard',
    priceMinor: 349900,
    totalQuantity: 10,
  },
  {
    id: '00000000-0000-4000-8000-000000000003',
    name: 'USB-C Hub',
    priceMinor: 199900,
    totalQuantity: 15,
  },
  {
    id: '00000000-0000-4000-8000-000000000004',
    name: '27-inch Monitor',
    priceMinor: 1899900,
    totalQuantity: 5,
  },
  {
    id: '00000000-0000-4000-8000-000000000005',
    name: 'Laptop Stand',
    priceMinor: 129900,
    totalQuantity: 20,
  },
  {
    id: '00000000-0000-4000-8000-000000000006',
    name: 'Noise-Cancelling Headphones',
    priceMinor: 999900,
    totalQuantity: 8,
  },
  {
    id: '00000000-0000-4000-8000-000000000007',
    name: 'Webcam 1080p',
    priceMinor: 249900,
    totalQuantity: 12,
  },
  {
    id: '00000000-0000-4000-8000-000000000008',
    name: 'Desk Lamp',
    priceMinor: 89900,
    totalQuantity: 30,
  },
  // Stock 1: for demonstrating two customers trying to reserve the last item at once.
  {
    id: '00000000-0000-4000-8000-000000000009',
    name: 'Limited Edition Mug',
    priceMinor: 59900,
    totalQuantity: 1,
  },
  // Inactive: customers must not see it; admins can reactivate it.
  {
    id: '00000000-0000-4000-8000-000000000010',
    name: 'Discontinued Speaker',
    priceMinor: 149900,
    totalQuantity: 4,
    isActive: false,
  },
];

async function upsertUser(email: string, password: string, role: Role): Promise<void> {
  const passwordHash = await hash(password, BCRYPT_SALT_ROUNDS);
  // Re-running updates the password and role, so changing .env and re-seeding resets them.
  await prisma.user.upsert({
    where: { email },
    create: { email, passwordHash, role },
    update: { passwordHash, role },
  });
}

async function seed(): Promise<void> {
  const parsed = seedEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(`Invalid seed settings in .env:\n${z.prettifyError(parsed.error)}`);
  }
  const seedEnv = parsed.data;

  await upsertUser(seedEnv.SEED_ADMIN_EMAIL, seedEnv.SEED_ADMIN_PASSWORD, Role.ADMIN);
  for (const email of CUSTOMER_EMAILS) {
    await upsertUser(email, seedEnv.SEED_CUSTOMER_PASSWORD, Role.CUSTOMER);
  }

  for (const product of PRODUCTS) {
    // update: {} -> existing products are left alone, so stock and reservations survive a re-run.
    await prisma.product.upsert({ where: { id: product.id }, create: product, update: {} });
  }

  logger.info({ users: 1 + CUSTOMER_EMAILS.length, products: PRODUCTS.length }, 'Seed complete');
}

seed()
  .catch((error: unknown) => {
    logger.fatal({ err: error }, 'Seed failed');
    process.exitCode = 1;
  })
  .finally(() => disconnectDatabase());
