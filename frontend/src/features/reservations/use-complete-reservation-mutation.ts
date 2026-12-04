/**
 * useCompleteReservationMutation
 *
 * Confirms (completes) the customer's reservation. If refused (for example it just expired), the
 * reservation is reloaded so the page shows the real state.
 */

import { type UseMutationResult, useMutation, useQueryClient } from '@tanstack/react-query';

import type { ApiError } from '@/lib/api-client';

import { reservationApi } from './reservation.api';
import { applyReservationChange, reservationKeys } from './reservation.keys';
import type { Reservation } from './reservation.types';

export function useCompleteReservationMutation(): UseMutationResult<Reservation, ApiError, string> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => reservationApi.complete(id),
    onSuccess: (reservation) => applyReservationChange(queryClient, reservation),
    onError: (_error, id) =>
      queryClient.invalidateQueries({ queryKey: reservationKeys.detail(id) }),
  });
}
