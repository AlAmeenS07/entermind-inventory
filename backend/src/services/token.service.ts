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

// A valid signature proves we issued the token; this check proves it has the shape we expect.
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
      // Pinning the algorithm blocks "alg: none" and algorithm-switching attacks.
      const decoded = verify(token, this.options.jwtSecret, { algorithms: [JWT_ALGORITHM] });
      const claims = accessTokenClaimsSchema.safeParse(decoded);
      return claims.success ? { userId: claims.data.sub, role: claims.data.role } : null;
    } catch {
      // Bad signature, malformed or expired: all mean "not authenticated".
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

  // SHA-256 (not bcrypt) is enough: the token is 256 random bits, so it cannot be brute-forced,
  // and a fast, repeatable hash lets us find the row by it.
  hashRefreshToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
