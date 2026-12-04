/**
 * Token service interface
 *
 * - Access tokens: signed JWTs; verifying returns null when one is malformed, tampered with or expired.
 * - Refresh tokens: the plain token is sent to the browser once, in the cookie; only its hash
 *   is stored in the database.
 */

import type { Role } from '@/generated/prisma/client';

export type AccessTokenPayload = {
  userId: string;
  role: Role;
};

export type IssuedRefreshToken = {
  token: string;
  tokenHash: string;
  expiresAt: Date;
};

export interface ITokenService {
  signAccessToken(payload: AccessTokenPayload): string;
  verifyAccessToken(token: string): AccessTokenPayload | null;
  createRefreshToken(): IssuedRefreshToken;
  hashRefreshToken(token: string): string;
}
