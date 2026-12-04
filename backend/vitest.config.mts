import { resolve } from 'node:path';

import { defineConfig } from 'vitest/config';

// Integration tests: the real app against a real PostgreSQL test database (.env.test), because
// the rules under test (no overselling, one hold per idempotency key) live in SQL.
export default defineConfig({
  resolve: { alias: { '@': resolve(import.meta.dirname, 'src') } },
  test: {
    include: ['tests/**/*.test.ts'],
    // Once per run: refuses a non-test database, migrates it and empties it.
    globalSetup: ['tests/setup/global-setup.ts'],
    // Before each test file's imports, so src/config/env.config.ts reads the test settings.
    setupFiles: ['tests/setup/load-env.ts'],
    // Files share one database: run them one after another so their numbers never mix.
    fileParallelism: false,
    // Concurrency tests send dozens of requests that each wait for row locks.
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
