/**
 * Server constants
 *
 * - How long shutdown waits for open requests before forcing the process to exit.
 * - The API prefix: a breaking change would get /api/v2 next to /api/v1.
 */

export const SHUTDOWN_TIMEOUT_MS = 10_000;

export const API_V1_PREFIX = '/api/v1';
