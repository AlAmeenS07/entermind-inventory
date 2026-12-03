import type { Prisma } from '@/generated/prisma/client';

// A database client that may be inside a transaction. Repository methods that can take part in
// one accept it as an optional last argument; services only pass it along, never use it.
export type DbClient = Prisma.TransactionClient;

export interface ITransactionManager {
  // Runs `work` in one transaction: everything commits together, or a thrown error rolls it all back.
  run<T>(work: (tx: DbClient) => Promise<T>): Promise<T>;
}
