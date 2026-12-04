/**
 * Reservation query keys
 *
 * The admin keys sit under the same root, so anything that invalidates `all` (an action, or a
 * countdown reaching 0) refreshes the admin table too.
 * applyReservationChange: after reserve, complete or cancel, shows the new state at once and
 * refetches what it changed (available stock in the catalogue, the reservation lists).
 */

import type { QueryClient } from '@tanstack/react-query';

import { productKeys } from '@/features/products/product.keys';

import type { AdminReservationFilters } from './admin-reservation.types';
import type { Reservation, ReservationFilters } from './reservation.types';

export const reservationKeys = {
  all: ['reservations'] as const,
  list: (filters: ReservationFilters) => [...reservationKeys.all, 'list', filters] as const,
  detail: (id: string) => [...reservationKeys.all, 'detail', id] as const,
  adminAll: () => [...reservationKeys.all, 'admin'] as const,
  adminList: (filters: AdminReservationFilters) =>
    [...reservationKeys.adminAll(), 'list', filters] as const,
};

export function applyReservationChange(queryClient: QueryClient, reservation: Reservation): void {
  void queryClient.invalidateQueries({ queryKey: productKeys.all });
  void queryClient.invalidateQueries({ queryKey: reservationKeys.all });
  queryClient.setQueryData(reservationKeys.detail(reservation.id), reservation);
}
