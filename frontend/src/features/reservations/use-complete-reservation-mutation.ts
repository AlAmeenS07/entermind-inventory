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
    // Refused (e.g. it just expired): reload it so the page shows the real state.
    onError: (_error, id) =>
      queryClient.invalidateQueries({ queryKey: reservationKeys.detail(id) }),
  });
}
