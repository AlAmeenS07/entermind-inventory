import { existsSync } from 'node:fs';

import { defineConfig } from 'prisma/config';

// Prisma 7 no longer reads .env by itself; Node's built-in loader does it without dotenv.
// The file is optional so CI and production can pass real environment variables instead.
if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  // Not env(): it throws when unset, which would break `prisma generate` in CI (no database needed there).
  datasource: { url: process.env.DATABASE_URL },
});
