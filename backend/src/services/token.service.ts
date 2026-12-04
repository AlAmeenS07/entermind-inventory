/**
 * Token service
 *
 * - Access tokens: signed JWTs. The algorithm is pinned, which blocks "alg: none" and algorithm
 *   switching. A valid signature proves we issued the token; a Zod check proves its shape.
 *   A bad signature, malformed or expired token all mean "not authenticated" (null).
 * - Refresh tokens: 256 random bits, stored as a SHA-256 hash. SHA-256 (not bcrypt) is enough
 *   because the token cannot be brute-forced, and a fast, repeatable hash lets us find the row.
 */

import { createHash, randomBytes } from 'node:crypto';

import { sign, verify } from 'jsonwebtoken';
import { z } from 'zod';

import {
  JWT_ALGORITHM,
  MS_PER_DAY,
  REFRESH_TOKEN_BYTES,
  SECONDS_PER_MINUTE,
} from '@/constants/auth.constants';
import { Role } from '@/generated/prisma/client';
import type {
  AccessTokenPayload,
  IssuedRefreshToken,
  ITokenService,
} from '@/interfaces/auth/token.service.interface';

const accessTokenClaimsSchema = z.object({ sub: z.uuid(), role: z.enum(Role) });

export type TokenServiceOptions = {
  jwtSecret: string;
  accessTokenMinutes: number;
  refreshTokenDays: number;
};

export class TokenService implements ITokenService {
  constructor(private readonly options: TokenServiceOptions) {}

  signAccessToken({ userId, role }: AccessTokenPayload): string {
    return sign({ role }, this.options.jwtSecret, {
      subject: userId,
      expiresIn: this.options.accessTokenMinutes * SECONDS_PER_MINUTE,
      algorithm: JWT_ALGORITHM,
    });
  }

  verifyAccessToken(token: string): AccessTokenPayload | null {
    try {
      const decoded = verify(token, this.options.jwtSecret, { algorithms: [JWT_ALGORITHM] });
      const claims = accessTokenClaimsSchema.safeParse(decoded);
      return claims.success ? { userId: claims.data.sub, role: claims.data.role } : null;
    } catch {
      return null;
    }
  }

  createRefreshToken(): IssuedRefreshToken {
    const token = randomBytes(REFRESH_TOKEN_BYTES).toString('base64url');
    return {
      token,
      tokenHash: this.hashRefreshToken(token),
      expiresAt: new Date(Date.now() + this.options.refreshTokenDays * MS_PER_DAY),
    };
  }

  hashRefreshToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
