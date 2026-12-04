/**
 * Reservation repository interface
 *
 * - ReservationDetail: a reservation with its lines, each line's product name and the customer.
 * - The deadline is computed from the database clock, so app servers' clocks do not matter.
 * - Filters: no userId means everyone's (admin); status matches what the customer sees, so an
 *   overdue PENDING reservation counts as EXPIRED.
 * - createPending throws DuplicateIdempotencyKeyError when the user already used the key.
 * - markCompleted / markCancelled / markExpired are the only ways out of PENDING; they return
 *   false (or 0) when nothing changed, for example the time is up or it already left PENDING.
 * - lockOverdue locks up to `limit` overdue reservations, skipping rows another transaction
 *   holds; it must run inside a transaction to keep the locks.
 */

import type {
  CancelledBy,
  Reservation,
  ReservationItem,
  ReservationStatus,
} from '@/generated/prisma/client';
import type { DbClient } from '@/interfaces/db/transaction-manager.interface';

export type ReservationDetail = Reservation & {
  items: (ReservationItem & { product: { name: string } })[];
  user: { id: string; email: string };
};

export type CreatePendingReservationData = {
  userId: string;
  idempotencyKey: string;
  ttlMinutes: number;
};

export type ReservationLineData = {
  productId: string;
  quantity: number;
  unitPriceMinor: number;
};

export type ReservationFilter = {
  userId?: string;
  customerSearch?: string;
  status?: ReservationStatus;
  skip: number;
  take: number;
};

export type ReservationPage = {
  reservations: ReservationDetail[];
  total: number;
};

export type OverdueBatch = {
  reservationIds: string[];
  items: { productId: string; quantity: number }[];
};

export interface IReservationRepository {
  findByIdempotencyKey(userId: string, idempotencyKey: string): Promise<ReservationDetail | null>;
  findById(id: string, db?: DbClient): Promise<ReservationDetail | null>;
  createPending(data: CreatePendingReservationData, db?: DbClient): Promise<string>;
  addItems(reservationId: string, lines: ReservationLineData[], db?: DbClient): Promise<void>;
  findPage(filter: ReservationFilter): Promise<ReservationPage>;
  markCompleted(id: string, db?: DbClient): Promise<boolean>;
  markCancelled(id: string, cancelledBy: CancelledBy, db?: DbClient): Promise<boolean>;
  lockOverdue(limit: number, db: DbClient): Promise<OverdueBatch>;
  markExpired(ids: string[], db?: DbClient): Promise<number>;
}
