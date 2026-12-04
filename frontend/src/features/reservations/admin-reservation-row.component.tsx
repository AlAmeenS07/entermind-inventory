/**
 * Admin reservation row
 *
 * One reservation in the admin table. Below 640px each cell becomes a "Label: value" line
 * (ui.md responsive tables). Long emails may break anywhere on small screens; on wide ones
 * they stay on one line.
 */

import { Button } from '@/components/ui/button.component';
import { formatDateTime } from '@/lib/format.util';
import { formatPaise } from '@/lib/money.util';

import type { AdminReservation } from './admin-reservation.types';
import { ReservationStatus } from './reservation.types';
import { ReservationStatusText } from './reservation-status.component';
import { useReservationCountdown } from './use-reservation-countdown';

type AdminReservationRowProps = {
  reservation: AdminReservation;
  onCancel: (reservation: AdminReservation) => void;
  isCancelling: boolean;
};

const CELL = 'px-4 py-3 align-top max-sm:flex max-sm:justify-between max-sm:gap-4 max-sm:py-1.5';
const MOBILE_LABEL = 'text-tag text-ink-muted font-mono tracking-widest uppercase sm:hidden';
const SHORT_ID_LENGTH = 8;

export function AdminReservationRow({
  reservation,
  onCancel,
  isCancelling,
}: AdminReservationRowProps): React.JSX.Element {
  const { status, msLeft } = useReservationCountdown(reservation);
  const isPending = status === ReservationStatus.PENDING;

  return (
    <tr
      className={`border-line border-b last:border-b-0 max-sm:block max-sm:py-3 ${
        isPending ? '' : 'text-ink-muted'
      }`}
    >
      <td className={CELL}>
        <span className={MOBILE_LABEL}>Customer</span>
        <span className="font-mono break-all max-sm:text-right xl:break-normal xl:whitespace-nowrap">
          {reservation.customer.email}
        </span>
      </td>
      <td className={CELL}>
        <span className={MOBILE_LABEL}>Items</span>
        <span className="flex flex-col gap-0.5 max-sm:items-end max-sm:text-right">
          {reservation.items.map((item) => (
            <span key={item.productId} className="font-semibold">
              {item.productName} × {item.quantity}
            </span>
          ))}
          <span className="text-meta text-ink-muted font-mono">
            Ref {reservation.id.slice(0, SHORT_ID_LENGTH)}
          </span>
        </span>
      </td>
      <td className={`${CELL} xl:whitespace-nowrap`}>
        <span className={MOBILE_LABEL}>Status</span>
        <ReservationStatusText status={status} msLeft={msLeft} />
      </td>
      <td className={`${CELL} font-mono font-black whitespace-nowrap sm:text-right`}>
        <span className={MOBILE_LABEL}>Total</span>
        {formatPaise(reservation.totalMinor)}
      </td>
      <td className={`${CELL} text-meta font-mono sm:whitespace-nowrap sm:max-lg:hidden`}>
        <span className={MOBILE_LABEL}>Reserved</span>
        {formatDateTime(reservation.createdAt)}
      </td>
      <td className={`${CELL} max-sm:pt-3`}>
        {isPending && (
          <Button
            variant="secondary"
            className="max-sm:w-full"
            onClick={() => onCancel(reservation)}
            disabled={isCancelling}
          >
            {isCancelling ? 'Cancelling…' : 'Cancel'}
          </Button>
        )}
      </td>
    </tr>
  );
}
