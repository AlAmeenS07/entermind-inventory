/**
 * Load test env
 *
 * Runs before each test file's imports, so env.config.ts reads the test settings.
 */

import { loadTestEnv } from './test-env';

loadTestEnv();
