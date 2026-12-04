/**
 * Global test setup
 *
 * Vitest runs setup() once before all test files. It brings the test database to the latest
 * schema (the same migrations as production) and empties it, so every run starts clean.
 */

import { execSync } from 'node:child_process';

import pg from 'pg';

import { loadTestEnv } from './test-env';

export async function setup(): Promise<void> {
  loadTestEnv();

  execSync('npx prisma migrate deploy', { stdio: 'pipe', env: process.env });

  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    await client.query(
      'TRUNCATE reservation_items, reservations, refresh_tokens, products, users RESTART IDENTITY CASCADE',
    );
  } finally {
    await client.end();
  }
}
