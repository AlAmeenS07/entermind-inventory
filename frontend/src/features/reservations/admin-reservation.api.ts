/**
 * Admin reservation API
 *
 * - list: every customer's reservations, newest first; no status parameter means every status.
 * - cancel: cancels a customer's pending reservation; the server releases its stock.
 */

import { API_PATHS } from '@/constants/api.constants';
import { ADMIN_RESERVATIONS_PAGE_SIZE } from '@/constants/reservation.constants';
import { apiGet, apiPost } from '@/lib/api-client';

import {
  type AdminReservation,
  type AdminReservationFilters,
  type AdminReservationList,
  AdminReservationStatusFilter,
} from './admin-reservation.types';

export const adminReservationApi = {
  async list({ search, status, page }: AdminReservationFilters): Promise<AdminReservationList> {
    const reservationList = await apiGet<AdminReservationList>(API_PATHS.ADMIN_RESERVATIONS, {
      search: search || undefined,
      status: status === AdminReservationStatusFilter.ALL ? undefined : status,
      page,
      limit: ADMIN_RESERVATIONS_PAGE_SIZE,
    });
    return reservationList;
  },

  async cancel(id: string): Promise<AdminReservation> {
    const { reservation } = await apiPost<{ reservation: AdminReservation }>(
      `${API_PATHS.ADMIN_RESERVATIONS}/${id}/cancel`,
    );
    return reservation;
  },
};
