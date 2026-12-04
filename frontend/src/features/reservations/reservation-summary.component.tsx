/**
 * Reservation summary
 *
 * Status, countdown, total, what happened last (in words) and the actions: beside the items on
 * desktop, below them on phones. An admin cancel has its own red message (CancelledByAdmin).
 */

import { formatDateTime } from '@/lib/format.util';
import { formatPaise } from '@/lib/money.util';

import { CancelledByAdmin } from './cancelled-by-admin.component';
import { CancelledBy, type Reservation, ReservationStatus } from './reservation.types';
import { ReservationActions } from './reservation-actions.component';
import { ReservationStatusText } from './reservation-status.component';
import { useReservationCountdown } from './use-reservation-countdown';

type ReservationSummaryProps = {
  reservation: Reservation;
};

function outcomeOf(reservation: Reservation, status: ReservationStatus): string | null {
  if (status === ReservationStatus.COMPLETED && reservation.completedAt) {
    return `Confirmed on ${formatDateTime(reservation.completedAt)}.`;
  }
  if (status === ReservationStatus.CANCELLED && reservation.cancelledAt) {
    return `Cancelled by you on ${formatDateTime(reservation.cancelledAt)}.`;
  }
  if (status === ReservationStatus.EXPIRED) {
    return 'Time ran out, so the items went back on the shelf.';
  }
  return null;
}

export function ReservationSummary({ reservation }: ReservationSummaryProps): React.JSX.Element {
  const { status, msLeft } = useReservationCountdown(reservation);
  const isPending = status === ReservationStatus.PENDING;
  const isCancelledByAdmin =
    status === ReservationStatus.CANCELLED && reservation.cancelledBy === CancelledBy.ADMIN;
  const outcome = outcomeOf(reservation, status);

  return (
    <aside
      aria-label="Reservation summary"
      className="border-ink bg-surface shadow-hard flex flex-col gap-4 border-2 p-5"
    >
      <div className="hazard-tape -mx-5 -mt-5 h-1.5" aria-hidden="true" />
      <ReservationStatusText status={status} msLeft={msLeft} />
      <dl className="flex flex-col gap-2 font-mono">
        <div className="flex justify-between gap-4">
          <dt className="text-ink-muted">Reserved</dt>
          <dd className="text-right">{formatDateTime(reservation.createdAt)}</dd>
        </div>
        <div className="border-ink text-section flex justify-between gap-4 border-t-2 pt-2 font-black">
          <dt>Total</dt>
          <dd>{formatPaise(reservation.totalMinor)}</dd>
        </div>
      </dl>
      {isPending ? (
        <>
          <p className="text-meta text-ink-muted">
            The items are held for you. Confirm before the time runs out, or they go back on the
            shelf.
          </p>
          <ReservationActions reservationId={reservation.id} />
        </>
      ) : isCancelledByAdmin ? (
        <CancelledByAdmin cancelledAt={reservation.cancelledAt ?? undefined} />
      ) : (
        outcome && <p className="text-meta text-ink-muted">{outcome}</p>
      )}
    </aside>
  );
}
