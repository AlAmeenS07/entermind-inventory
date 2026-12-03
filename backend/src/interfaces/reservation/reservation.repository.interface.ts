import type {
  CancelledBy,
  Reservation,
  ReservationItem,
  ReservationStatus,
} from '@/generated/prisma/client';
import type { DbClient } from '@/interfaces/db/transaction-manager.interface';

// A reservation with its lines, each line's product name and the customer, as the API shows it.
export type ReservationDetail = Reservation & {
  items: (ReservationItem & { product: { name: string } })[];
  user: { id: string; email: string };
};

export type CreatePendingReservationData = {
  userId: string;
  idempotencyKey: string;
  // The deadline is computed from the database clock, so app servers' clocks do not matter.
  ttlMinutes: number;
};

export type ReservationLineData = {
  productId: string;
  quantity: number;
  unitPriceMinor: number;
};

export type ReservationFilter = {
  // One customer's reservations; left out (admin list) for everyone's.
  userId?: string;
  // Part of the customer's email, any case.
  customerSearch?: string;
  // Matches what the customer sees: an overdue PENDING reservation counts as EXPIRED.
  status?: ReservationStatus;
  skip: number;
  take: number;
};

export type ReservationPage = {
  reservations: ReservationDetail[];
  total: number;
};

// Overdue reservations locked by one expiry run, with every line they hold.
export type OverdueBatch = {
  reservationIds: string[];
  items: { productId: string; quantity: number }[];
};

export interface IReservationRepository {
  // The reservation this user created with this key, or null.
  findByIdempotencyKey(userId: string, idempotencyKey: string): Promise<ReservationDetail | null>;
  // Returns null when no reservation has this id (never throws for "missing").
  findById(id: string, db?: DbClient): Promise<ReservationDetail | null>;
  // Inserts the PENDING reservation row and returns its id. Throws DuplicateIdempotencyKeyError
  // when this user already has a reservation with this key.
  createPending(data: CreatePendingReservationData, db?: DbClient): Promise<string>;
  addItems(reservationId: string, lines: ReservationLineData[], db?: DbClient): Promise<void>;
  // One page of a user's reservations, newest first.
  findPage(filter: ReservationFilter): Promise<ReservationPage>;
  // PENDING → COMPLETED, only before the deadline. False when the reservation was not PENDING or
  // its time is up: then nothing changed.
  markCompleted(id: string, db?: DbClient): Promise<boolean>;
  // PENDING → CANCELLED, only before the deadline. False when nothing changed.
  markCancelled(id: string, cancelledBy: CancelledBy, db?: DbClient): Promise<boolean>;
  // Locks up to `limit` PENDING reservations past their deadline, oldest first. Rows another
  // transaction already holds are skipped. Must run inside a transaction (db) to keep the locks.
  lockOverdue(limit: number, db: DbClient): Promise<OverdueBatch>;
  // PENDING → EXPIRED for these ids. Returns how many changed.
  markExpired(ids: string[], db?: DbClient): Promise<number>;
}
