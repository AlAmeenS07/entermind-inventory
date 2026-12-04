/**
 * useReservationCountdown
 *
 * What to show now: status and time left (0 unless PENDING). A PENDING reservation whose time ran
 * out shows as EXPIRED at once, even before the next fetch says so.
 * When time is up it asks the server once, which then reports it as EXPIRED. There is no timed
 * polling: pending data also refreshes after the customer's own actions and when the window gets
 * focus again. cancelRefetch: false lets rows that run out together share one call.
 */

import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { useCountdown } from '@/hooks/use-countdown';

import { reservationKeys } from './reservation.keys';
import { type Reservation, ReservationStatus } from './reservation.types';

type ReservationCountdown = {
  status: ReservationStatus;
  msLeft: number;
};

export function useReservationCountdown(reservation: Reservation): ReservationCountdown {
  const queryClient = useQueryClient();
  const isPending = reservation.status === ReservationStatus.PENDING;
  const msLeft = useCountdown(isPending ? reservation.expiresAt : null);
  const hasRunOut = isPending && msLeft === 0;

  useEffect(() => {
    if (hasRunOut) {
      void queryClient.invalidateQueries(
        { queryKey: reservationKeys.all },
        { cancelRefetch: false },
      );
    }
  }, [hasRunOut, queryClient]);

  const status = hasRunOut ? ReservationStatus.EXPIRED : reservation.status;
  return { status, msLeft };
}
