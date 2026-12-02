import type { PrismaClient, RefreshToken } from '@/generated/prisma/client';
import type {
  CreateRefreshTokenData,
  IRefreshTokenRepository,
} from '@/interfaces/auth/refresh-token.repository.interface';

export class RefreshTokenRepository implements IRefreshTokenRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(data: CreateRefreshTokenData): Promise<void> {
    await this.prisma.refreshToken.create({ data });
  }

  findByHash(tokenHash: string): Promise<RefreshToken | null> {
    return this.prisma.refreshToken.findUnique({ where: { tokenHash } });
  }

  async revoke(id: string): Promise<void> {
    // Only active tokens: revoking twice keeps the original revoked_at.
    await this.prisma.refreshToken.updateMany({
      where: { id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}
