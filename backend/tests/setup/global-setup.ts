import { execSync } from 'node:child_process';

import pg from 'pg';

import { loadTestEnv } from './test-env';

// Vitest runs setup() once before all test files: brings the test database to the latest schema and empties it,
// so every run starts from the same clean state.
export async function setup(): Promise<void> {
  loadTestEnv();

  // The same migrations as production; the URL comes from .env.test through process.env.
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
