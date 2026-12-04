/**
 * Reservation service interface
 *
 * - create: holds stock for every item, all or nothing. Safe to retry with the same key:
 *   replayed is true when the original reservation is returned and nothing new was held.
 * - getById: 404 when missing or owned by someone else.
 * - complete / cancel: PENDING to COMPLETED / CANCELLED; a retry after success returns the same result.
 * - Admin: list every customer's reservations and cancel any PENDING one.
 * - expireOverdue: for the expiry job; expires one batch and returns how many.
 */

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
  replayed: boolean;
};

export interface IReservationService {
  create(
    userId: string,
    idempotencyKey: string,
    input: CreateReservationRequest,
  ): Promise<CreateReservationResult>;
  list(userId: string, query: ListReservationsQuery): Promise<ReservationListResponse>;
  getById(userId: string, id: string): Promise<ReservationResponse>;
  complete(userId: string, id: string): Promise<ReservationResponse>;
  cancel(userId: string, id: string): Promise<ReservationResponse>;
  listForAdmin(query: AdminListReservationsQuery): Promise<AdminReservationListResponse>;
  cancelByAdmin(id: string): Promise<AdminReservationResponse>;
  expireOverdue(): Promise<number>;
}
