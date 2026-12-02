import type { Role } from '@/generated/prisma/client';

export type AccessTokenPayload = {
  userId: string;
  role: Role;
};

export type IssuedRefreshToken = {
  // Sent to the browser once, in the cookie.
  token: string;
  // The only form stored in the database.
  tokenHash: string;
  expiresAt: Date;
};

export interface ITokenService {
  signAccessToken(payload: AccessTokenPayload): string;
  // Null when the token is malformed, tampered with or expired.
  verifyAccessToken(token: string): AccessTokenPayload | null;
  createRefreshToken(): IssuedRefreshToken;
  hashRefreshToken(token: string): string;
}
