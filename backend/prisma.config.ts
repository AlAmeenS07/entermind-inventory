/**
 * Prisma config
 *
 * - Prisma 7 no longer reads .env by itself; Node's built-in loader does it. The file is
 *   optional, so CI and production can pass real environment variables instead.
 * - `prisma db seed` runs prisma/seed.ts.
 * - The URL is read with process.env, not env(): env() throws when unset, which would break
 *   `prisma generate` in CI, where no database is needed.
 */

import { existsSync } from 'node:fs';

import { defineConfig } from 'prisma/config';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations', seed: 'tsx prisma/seed.ts' },
  datasource: { url: process.env.DATABASE_URL },
});
