import type { PrismaClient } from '@/generated/prisma/client';
import type { DbClient, ITransactionManager } from '@/interfaces/db/transaction-manager.interface';

// Wraps Prisma's interactive transaction. READ COMMITTED (PostgreSQL's default) is what the
// conditional stock updates rely on: a blocked UPDATE re-checks its WHERE against the newly
// committed row, so two buyers can never both take the last unit.
export class PrismaTransactionManager implements ITransactionManager {
  constructor(private readonly prisma: PrismaClient) {}

  async run<T>(work: (tx: DbClient) => Promise<T>): Promise<T> {
    const result = await this.prisma.$transaction(work);
    return result;
  }
}
