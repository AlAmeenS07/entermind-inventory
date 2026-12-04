/**
 * Vitest config
 *
 * Integration tests: the real app against a real PostgreSQL test database (.env.test), because
 * the rules under test (no overselling, one hold per idempotency key) live in SQL.
 * - globalSetup: once per run, refuses a non-test database, migrates it and empties it.
 * - setupFiles: before each test file, loads the test settings.
 * - fileParallelism off: the files share one database, so they run one after another.
 * - Longer timeouts: the concurrency tests send dozens of requests that wait for row locks.
 */

import { resolve } from 'node:path';

import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@': resolve(import.meta.dirname, 'src') } },
  test: {
    include: ['tests/**/*.test.ts'],
    globalSetup: ['tests/setup/global-setup.ts'],
    setupFiles: ['tests/setup/load-env.ts'],
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
