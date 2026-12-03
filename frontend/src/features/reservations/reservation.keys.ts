import type { QueryClient } from '@tanstack/react-query';

import { productKeys } from '@/features/products/product.keys';

import type { Reservation, ReservationFilters } from './reservation.types';

// Cache keys for the customer's reservations.
export const reservationKeys = {
  all: ['reservations'] as const,
  list: (filters: ReservationFilters) => [...reservationKeys.all, 'list', filters] as const,
  detail: (id: string) => [...reservationKeys.all, 'detail', id] as const,
};

// After reserve, complete or cancel: show the new state at once, and refetch what it changed
// (available stock in the catalogue, the reservation lists).
export function applyReservationChange(queryClient: QueryClient, reservation: Reservation): void {
  void queryClient.invalidateQueries({ queryKey: productKeys.all });
  void queryClient.invalidateQueries({ queryKey: reservationKeys.all });
  queryClient.setQueryData(reservationKeys.detail(reservation.id), reservation);
}
