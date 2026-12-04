/**
 * Auth constants
 *
 * Fixed rules that never change per environment (token lifetimes, bcrypt cost and the cookie
 * name are in env.config.ts instead).
 * - The JWT algorithm is fixed on purpose: a configurable one opens "alg switching" attacks.
 * - 32 random bytes (256 bits) make a refresh token impossible to guess.
 * - The cookie path must match the auth mount path in app.ts: the browser sends it only there.
 */

import { API_V1_PREFIX } from './server.constants';

export const PASSWORD_MIN_LENGTH = 8;

export const JWT_ALGORITHM = 'HS256';

export const REFRESH_TOKEN_BYTES = 32;
export const REFRESH_TOKEN_COOKIE_PATH = `${API_V1_PREFIX}/auth`;

export const SECONDS_PER_MINUTE = 60;
export const MS_PER_DAY = 24 * 60 * 60 * 1000;
