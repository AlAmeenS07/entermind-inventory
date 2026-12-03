import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { useCountdown } from '@/hooks/use-countdown';

import { reservationKeys } from './reservation.keys';
import { type Reservation, ReservationStatus } from './reservation.types';

type ReservationCountdown = {
  // What to show now: a PENDING reservation whose time ran out is EXPIRED, even before the next
  // fetch says so.
  status: ReservationStatus;
  // Time left while PENDING, otherwise 0.
  msLeft: number;
};

export function useReservationCountdown(reservation: Reservation): ReservationCountdown {
  const queryClient = useQueryClient();
  const isPending = reservation.status === ReservationStatus.PENDING;
  const msLeft = useCountdown(isPending ? reservation.expiresAt : null);
  const hasRunOut = isPending && msLeft === 0;

  // Time is up: ask the server once, which then reports the reservation as EXPIRED. There is no
  // timed polling: pending data also refreshes after the customer's own actions and when the
  // window gets focus again. cancelRefetch: false lets rows that run out together share one call.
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
