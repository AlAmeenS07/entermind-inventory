import { formatCountdown } from '@/lib/format.util';

import { ReservationStatus } from './reservation.types';

type ReservationStatusTextProps = {
  status: ReservationStatus;
  msLeft: number;
};

const STATUS_LABELS: Record<ReservationStatus, string> = {
  [ReservationStatus.PENDING]: 'Pending',
  [ReservationStatus.COMPLETED]: 'Completed',
  [ReservationStatus.CANCELLED]: 'Cancelled',
  [ReservationStatus.EXPIRED]: 'Expired',
};

// Colour only adds meaning to the word (ui.md): done = sage, finished without a sale = muted.
const STATUS_CLASSES: Record<ReservationStatus, string> = {
  [ReservationStatus.PENDING]: 'text-ink',
  [ReservationStatus.COMPLETED]: 'text-sage',
  [ReservationStatus.CANCELLED]: 'text-ink-muted',
  [ReservationStatus.EXPIRED]: 'text-ink-muted',
};

// "Pending · 08:42 left". Only the status word is a live region, so screen readers hear
// "Expired" once instead of every tick of the countdown.
export function ReservationStatusText({
  status,
  msLeft,
}: ReservationStatusTextProps): React.JSX.Element {
  return (
    <p
      className={`${STATUS_CLASSES[status]} text-tag font-mono font-semibold tracking-widest uppercase`}
    >
      <span aria-live="polite">{STATUS_LABELS[status]}</span>
      {status === ReservationStatus.PENDING && (
        <>
          {' · '}
          <span role="timer">{formatCountdown(msLeft)} left</span>
        </>
      )}
    </p>
  );
}
