import type {
  AdminReservationListResponse,
  AdminReservationResponse,
  ReservationListResponse,
  ReservationResponse,
} from '@/dtos/reservation.dto';
import type {
  AdminListReservationsQuery,
  CreateReservationRequest,
  ListReservationsQuery,
} from '@/schemas/reservation.schema';

export type CreateReservationResult = {
  reservation: ReservationResponse;
  // True when this key was already used: the original reservation is returned, nothing new held.
  replayed: boolean;
};

export interface IReservationService {
  // Holds stock for every item, all or nothing. Safe to retry with the same idempotency key.
  create(
    userId: string,
    idempotencyKey: string,
    input: CreateReservationRequest,
  ): Promise<CreateReservationResult>;
  // The user's own reservations, newest first.
  list(userId: string, query: ListReservationsQuery): Promise<ReservationListResponse>;
  // 404 when missing or owned by someone else.
  getById(userId: string, id: string): Promise<ReservationResponse>;
  // PENDING → COMPLETED. Retrying after success returns the same result.
  complete(userId: string, id: string): Promise<ReservationResponse>;
  // PENDING → CANCELLED. Retrying after success returns the same result.
  cancel(userId: string, id: string): Promise<ReservationResponse>;
  // Admin: every customer's reservations, newest first.
  listForAdmin(query: AdminListReservationsQuery): Promise<AdminReservationListResponse>;
  // Admin: PENDING → CANCELLED for any customer's reservation. 404 when missing.
  cancelByAdmin(id: string): Promise<AdminReservationResponse>;
  // For the expiry job: expires one batch of overdue reservations, returns how many.
  expireOverdue(): Promise<number>;
}
