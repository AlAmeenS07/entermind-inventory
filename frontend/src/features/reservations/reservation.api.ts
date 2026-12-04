/**
 * Reservation API
 *
 * - list: newest first. PENDING lists only reservations with time left; EXPIRED also lists
 *   overdue ones.
 * - create: sends the Idempotency-Key. Retrying with the same key returns the reservation already
 *   made, never a second one.
 * - get, complete and cancel one reservation.
 */

import { API_PATHS } from '@/constants/api.constants';
import { IDEMPOTENCY_KEY_HEADER, RESERVATIONS_PAGE_SIZE } from '@/constants/reservation.constants';
import { apiGet, apiPost } from '@/lib/api-client';

import type {
  Reservation,
  ReservationFilters,
  ReservationLineInput,
  ReservationList,
} from './reservation.types';

type ReservationBody = { reservation: Reservation };

export const reservationApi = {
  async list({ status, page }: ReservationFilters): Promise<ReservationList> {
    const reservationList = await apiGet<ReservationList>(API_PATHS.RESERVATIONS, {
      status,
      page,
      limit: RESERVATIONS_PAGE_SIZE,
    });
    return reservationList;
  },

  async create(items: ReservationLineInput[], idempotencyKey: string): Promise<Reservation> {
    const { reservation } = await apiPost<ReservationBody>(
      API_PATHS.RESERVATIONS,
      { items },
      { [IDEMPOTENCY_KEY_HEADER]: idempotencyKey },
    );
    return reservation;
  },

  async get(id: string): Promise<Reservation> {
    const { reservation } = await apiGet<ReservationBody>(`${API_PATHS.RESERVATIONS}/${id}`);
    return reservation;
  },

  async complete(id: string): Promise<Reservation> {
    const { reservation } = await apiPost<ReservationBody>(
      `${API_PATHS.RESERVATIONS}/${id}/complete`,
    );
    return reservation;
  },

  async cancel(id: string): Promise<Reservation> {
    const { reservation } = await apiPost<ReservationBody>(
      `${API_PATHS.RESERVATIONS}/${id}/cancel`,
    );
    return reservation;
  },
};
