// Fixed rules and facts. Settings that may differ per environment (token lifetimes,
// bcrypt cost, cookie name) are in env.config.ts instead.

export const PASSWORD_MIN_LENGTH = 8;
// bcrypt only uses the first 72 bytes of a password; longer ones are rejected instead of silently cut.
export const PASSWORD_MAX_BYTES = 72;

// Fixed on purpose: a configurable algorithm opens "alg switching" attacks.
export const JWT_ALGORITHM = 'HS256';

// 32 random bytes = 256 bits: impossible to guess.
export const REFRESH_TOKEN_BYTES = 32;
// The browser sends the cookie only to the auth endpoints; must match the mount path in app.ts.
export const REFRESH_TOKEN_COOKIE_PATH = '/api/auth';

export const SECONDS_PER_MINUTE = 60;
export const MS_PER_DAY = 24 * 60 * 60 * 1000;
