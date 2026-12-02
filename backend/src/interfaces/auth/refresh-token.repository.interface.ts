import type { RefreshToken } from '@/generated/prisma/client';

export type CreateRefreshTokenData = {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
};

export interface IRefreshTokenRepository {
  create(data: CreateRefreshTokenData): Promise<void>;
  findByHash(tokenHash: string): Promise<RefreshToken | null>;
  revoke(id: string): Promise<void>;
}
