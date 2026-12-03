import type { Reservation, ReservationItem } from '@/generated/prisma/client';
import type { DbClient } from '@/interfaces/db/transaction-manager.interface';

// A reservation with its lines and each line's product name, as the API shows it.
export type ReservationDetail = Reservation & {
  items: (ReservationItem & { product: { name: string } })[];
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

export interface IReservationRepository {
  // The reservation this user created with this key, or null.
  findByIdempotencyKey(userId: string, idempotencyKey: string): Promise<ReservationDetail | null>;
  // Returns null when no reservation has this id (never throws for "missing").
  findById(id: string, db?: DbClient): Promise<ReservationDetail | null>;
  // Inserts the PENDING reservation row and returns its id. Throws DuplicateIdempotencyKeyError
  // when this user already has a reservation with this key.
  createPending(data: CreatePendingReservationData, db?: DbClient): Promise<string>;
  addItems(reservationId: string, lines: ReservationLineData[], db?: DbClient): Promise<void>;
}
