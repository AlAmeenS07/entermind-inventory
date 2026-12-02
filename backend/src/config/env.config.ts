import { z } from 'zod';

const DEFAULT_PORT = 4000;

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production']),
  PORT: z.coerce.number().int().positive().default(DEFAULT_PORT),
  WEB_ORIGIN: z.url(),
  DATABASE_URL: z.url(),
});

export type Env = z.infer<typeof envSchema>;

const parsed = envSchema.safeParse(process.env);

// Fail fast: the app must not start with missing or invalid settings.
if (!parsed.success) {
  throw new Error(`Invalid environment variables:\n${z.prettifyError(parsed.error)}`);
}

export const env: Env = parsed.data;
