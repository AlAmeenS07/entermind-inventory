/**
 * Reservation row
 *
 * One reservation in "My reservations"; the whole row opens its page.
 */

import { Link } from 'react-router';

import { reservationPath } from '@/constants/routes.constants';
import { formatDateTime } from '@/lib/format.util';
import { formatPaise } from '@/lib/money.util';

import { CancelledByAdmin } from './cancelled-by-admin.component';
import { CancelledBy, type Reservation, ReservationStatus } from './reservation.types';
import { ReservationStatusText } from './reservation-status.component';
import { useReservationCountdown } from './use-reservation-countdown';

type ReservationRowProps = {
  reservation: Reservation;
};

const SHORT_ID_LENGTH = 8;

export function ReservationRow({ reservation }: ReservationRowProps): React.JSX.Element {
  const { status, msLeft } = useReservationCountdown(reservation);
  const itemSummary = reservation.items
    .map((item) => `${item.productName} × ${item.quantity}`)
    .join(' · ');
  const unitCount = reservation.items.reduce((sum, item) => sum + item.quantity, 0);
  const isCancelledByAdmin =
    status === ReservationStatus.CANCELLED && reservation.cancelledBy === CancelledBy.ADMIN;

  return (
    <li className="border-line border-b last:border-b-0">
      <Link
        to={reservationPath(reservation.id)}
        className="hover:bg-paper flex items-start justify-between gap-4 p-4 transition-colors duration-150"
      >
        <div className="flex min-w-0 flex-col gap-1">
          <ReservationStatusText status={status} msLeft={msLeft} />
          <p className="line-clamp-2 font-semibold">{itemSummary}</p>
          <p className="text-meta text-ink-muted font-mono">
            Ref {reservation.id.slice(0, SHORT_ID_LENGTH)} · {formatDateTime(reservation.createdAt)}
          </p>
          {isCancelledByAdmin && <CancelledByAdmin />}
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <p className="font-mono font-black">{formatPaise(reservation.totalMinor)}</p>
          <p className="text-meta text-ink-muted font-mono">
            {unitCount} {unitCount === 1 ? 'item' : 'items'}
          </p>
          <span className="text-meta decoration-signal font-semibold underline decoration-2 underline-offset-4">
            View
          </span>
        </div>
      </Link>
    </li>
  );
}
