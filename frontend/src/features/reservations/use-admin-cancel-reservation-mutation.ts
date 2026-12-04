/**
 * useAdminCancelReservationMutation
 *
 * Cancels any customer's reservation. On success or refusal (for example it just expired), the
 * table refetches to show the real state. A cancel also changes the reserved stock shown on the
 * admin products screen, so that refetches too.
 */

import { type UseMutationResult, useMutation, useQueryClient } from '@tanstack/react-query';

import { adminProductKeys } from '@/features/products/admin-product.keys';
import type { ApiError } from '@/lib/api-client';

import { adminReservationApi } from './admin-reservation.api';
import type { AdminReservation } from './admin-reservation.types';
import { reservationKeys } from './reservation.keys';

export function useAdminCancelReservationMutation(): UseMutationResult<
  AdminReservation,
  ApiError,
  string
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => adminReservationApi.cancel(id),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: reservationKeys.adminAll() });
      void queryClient.invalidateQueries({ queryKey: adminProductKeys.all });
    },
  });
}
