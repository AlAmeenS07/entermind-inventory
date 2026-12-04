/**
 * useAdminReservationsQuery
 *
 * One page of the admin reservations table. Keeps the current page on screen while the next loads.
 */

import { keepPreviousData, type UseQueryResult, useQuery } from '@tanstack/react-query';

import type { ApiError } from '@/lib/api-client';

import { adminReservationApi } from './admin-reservation.api';
import type { AdminReservationFilters, AdminReservationList } from './admin-reservation.types';
import { reservationKeys } from './reservation.keys';

export function useAdminReservationsQuery(
  filters: AdminReservationFilters,
): UseQueryResult<AdminReservationList, ApiError> {
  return useQuery({
    queryKey: reservationKeys.adminList(filters),
    queryFn: () => adminReservationApi.list(filters),
    placeholderData: keepPreviousData,
  });
}
