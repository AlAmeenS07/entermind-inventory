// Creates the admin account for local development: `npm run db:seed`.
// There is no public admin sign-up, so this is the only way an admin is created.
// Idempotent: running it again updates the admin instead of creating a duplicate.
import { z } from 'zod';

import { env } from '@/config/env.config';
import { PASSWORD_MIN_LENGTH } from '@/constants/auth.constants';
import { disconnectDatabase, prisma } from '@/db/prisma.client';
import { Role } from '@/generated/prisma/client';
import { PasswordService } from '@/services/password.service';
import { logger } from '@/utils/logger.util';

// Seed-only settings: kept out of env.config.ts so the API server never requires them.
const seedEnvSchema = z.object({
  SEED_ADMIN_EMAIL: z.email().transform((email) => email.toLowerCase()),
  SEED_ADMIN_PASSWORD: z.string().min(PASSWORD_MIN_LENGTH),
});

async function seed(): Promise<void> {
  const parsed = seedEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(`Invalid seed settings in .env:\n${z.prettifyError(parsed.error)}`);
  }
  const { SEED_ADMIN_EMAIL: email, SEED_ADMIN_PASSWORD: password } = parsed.data;

  const passwordHash = await new PasswordService(env.BCRYPT_SALT_ROUNDS).hash(password);
  // Re-running resets the password and role to match .env.
  await prisma.user.upsert({
    where: { email },
    create: { email, passwordHash, role: Role.ADMIN },
    update: { passwordHash, role: Role.ADMIN },
  });

  logger.info('Admin seeded');
}

seed()
  .catch((error: unknown) => {
    logger.fatal({ err: error }, 'Seed failed');
    process.exitCode = 1;
  })
  .finally(() => disconnectDatabase());
