/**
 * useReservationsQuery
 *
 * One page of "My reservations". Keeps the current page on screen while the next one loads.
 */

import { keepPreviousData, type UseQueryResult, useQuery } from '@tanstack/react-query';

import type { ApiError } from '@/lib/api-client';

import { reservationApi } from './reservation.api';
import { reservationKeys } from './reservation.keys';
import type { ReservationFilters, ReservationList } from './reservation.types';

export function useReservationsQuery(
  filters: ReservationFilters,
): UseQueryResult<ReservationList, ApiError> {
  return useQuery({
    queryKey: reservationKeys.list(filters),
    queryFn: () => reservationApi.list(filters),
    placeholderData: keepPreviousData,
  });
}
