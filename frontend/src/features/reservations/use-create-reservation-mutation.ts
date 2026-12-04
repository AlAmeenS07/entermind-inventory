/**
 * useCreateReservationMutation
 *
 * Reserves a list of lines with the cart's idempotency key.
 */

import { type UseMutationResult, useMutation, useQueryClient } from '@tanstack/react-query';

import type { ApiError } from '@/lib/api-client';

import { reservationApi } from './reservation.api';
import { applyReservationChange } from './reservation.keys';
import type { Reservation, ReservationLineInput } from './reservation.types';

type CreateReservationVariables = { items: ReservationLineInput[]; idempotencyKey: string };

export function useCreateReservationMutation(): UseMutationResult<
  Reservation,
  ApiError,
  CreateReservationVariables
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ items, idempotencyKey }) => reservationApi.create(items, idempotencyKey),
    onSuccess: (reservation) => applyReservationChange(queryClient, reservation),
  });
}
