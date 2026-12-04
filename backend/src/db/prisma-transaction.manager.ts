/**
 * Prisma transaction manager
 *
 * Runs work inside one Prisma interactive transaction: all of it or none of it.
 * It uses READ COMMITTED (PostgreSQL's default) on purpose: a blocked UPDATE re-checks its
 * WHERE against the newly committed row, so two buyers can never both take the last unit.
 */

import type { PrismaClient } from '@/generated/prisma/client';
import type { DbClient, ITransactionManager } from '@/interfaces/db/transaction-manager.interface';

export class PrismaTransactionManager implements ITransactionManager {
  constructor(private readonly prisma: PrismaClient) {}

  async run<T>(work: (tx: DbClient) => Promise<T>): Promise<T> {
    const result = await this.prisma.$transaction(work);
    return result;
  }
}
