import { existsSync } from 'node:fs';

const TEST_ENV_FILE = '.env.test';
// The tests empty the database, so they only ever run against one named like inventory_test.
const TEST_DATABASE_SUFFIX = '_test';

// Loads .env.test (when present; CI can pass real variables instead) and checks the database.
export function loadTestEnv(): void {
  if (existsSync(TEST_ENV_FILE)) {
    process.loadEnvFile(TEST_ENV_FILE);
  }
  const url = process.env.DATABASE_URL;
  const databaseName = url ? new URL(url).pathname.slice(1) : '';
  if (!databaseName.endsWith(TEST_DATABASE_SUFFIX)) {
    throw new Error(
      `Refusing to run tests: DATABASE_URL must name a database ending in "${TEST_DATABASE_SUFFIX}" ` +
        `(got "${databaseName}"). Create one and set it in ${TEST_ENV_FILE}.`,
    );
  }
}
