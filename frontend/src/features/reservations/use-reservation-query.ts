/**
 * useReservationQuery
 *
 * One reservation. "Not found" is not retried, because it will not change on a retry.
 */

import { type UseQueryResult, useQuery } from '@tanstack/react-query';

import { HTTP_NOT_FOUND } from '@/constants/api.constants';
import { QUERY_RETRY_COUNT } from '@/constants/query.constants';
import type { ApiError } from '@/lib/api-client';

import { reservationApi } from './reservation.api';
import { reservationKeys } from './reservation.keys';
import type { Reservation } from './reservation.types';

export function useReservationQuery(id: string): UseQueryResult<Reservation, ApiError> {
  return useQuery({
    queryKey: reservationKeys.detail(id),
    queryFn: () => reservationApi.get(id),
    retry: (failureCount, error) =>
      error.status !== HTTP_NOT_FOUND && failureCount < QUERY_RETRY_COUNT,
  });
}
