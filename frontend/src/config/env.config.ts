/**
 * Environment config
 *
 * Validates the Vite env variables once. Fails fast: a wrong API address would otherwise only
 * show up later as confusing network errors.
 */

import { z } from 'zod';

const envSchema = z.object({
  VITE_API_BASE_URL: z.url(),
});

const parsed = envSchema.safeParse(import.meta.env);

if (!parsed.success) {
  throw new Error(`Invalid environment variables:\n${z.prettifyError(parsed.error)}`);
}

export const env = parsed.data;
