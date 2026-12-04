/**
 * Transaction manager interface
 *
 * - DbClient: a database client that may be inside a transaction. Repository methods that can
 *   take part in one accept it as an optional last argument; services only pass it along.
 * - run(): everything inside commits together, or a thrown error rolls it all back.
 */

import type { Prisma } from '@/generated/prisma/client';

export type DbClient = Prisma.TransactionClient;

export interface ITransactionManager {
  run<T>(work: (tx: DbClient) => Promise<T>): Promise<T>;
}
