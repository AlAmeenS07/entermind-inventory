import { z } from 'zod';

const DEFAULT_PORT = 4000;
const DEFAULT_ACCESS_TOKEN_MINUTES = 15;
const DEFAULT_REFRESH_TOKEN_DAYS = 7;
// Each +1 doubles hashing time; 12 is about 250 ms.
const DEFAULT_BCRYPT_SALT_ROUNDS = 12;
const MIN_BCRYPT_SALT_ROUNDS = 10;
const MAX_BCRYPT_SALT_ROUNDS = 15;

const envSchema = z.object({
  // test: automated tests (npm test), with logging switched off.
  NODE_ENV: z.enum(['development', 'production', 'test']),
  PORT: z.coerce.number().int().positive().default(DEFAULT_PORT),
  WEB_ORIGIN: z.url(),
  DATABASE_URL: z.url(),
  // Signs access tokens. Long and random: anyone who knows it can forge a login.
  JWT_SECRET: z.string().min(32),
  // Short-lived: a stolen access token stops working quickly.
  JWT_ACCESS_EXPIRES_IN_MINUTES: z.coerce
    .number()
    .int()
    .positive()
    .default(DEFAULT_ACCESS_TOKEN_MINUTES),
  REFRESH_TOKEN_EXPIRES_IN_DAYS: z.coerce
    .number()
    .int()
    .positive()
    .default(DEFAULT_REFRESH_TOKEN_DAYS),
  REFRESH_TOKEN_COOKIE_NAME: z
    .string()
    .regex(/^[A-Za-z0-9_-]+$/)
    .default('refresh_token'),
  BCRYPT_SALT_ROUNDS: z.coerce
    .number()
    .int()
    .min(MIN_BCRYPT_SALT_ROUNDS)
    .max(MAX_BCRYPT_SALT_ROUNDS)
    .default(DEFAULT_BCRYPT_SALT_ROUNDS),
});

export type Env = z.infer<typeof envSchema>;

const parsed = envSchema.safeParse(process.env);

// Fail fast: the app must not start with missing or invalid settings.
if (!parsed.success) {
  throw new Error(`Invalid environment variables:\n${z.prettifyError(parsed.error)}`);
}

export const env: Env = parsed.data;
