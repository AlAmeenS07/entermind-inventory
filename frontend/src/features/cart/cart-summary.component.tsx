/**
 * Cart summary
 *
 * Totals beside the cart on desktop, below it on phones.
 * - error: why the last reserve failed, when no single line explains it (for example no connection).
 * - When the same cart can be sent again safely (same checkout key), the button says so.
 */

import { Button } from '@/components/ui/button.component';
import { RESERVATION_HOLD_MINUTES } from '@/constants/reservation.constants';
import { formatPaise } from '@/lib/money.util';

type CartSummaryProps = {
  totalQuantity: number;
  totalMinor: number;
  onReserve: () => void;
  isReserving: boolean;
  error: string | null;
  canRetry: boolean;
  onClear: () => void;
};

export function CartSummary({
  totalQuantity,
  totalMinor,
  onReserve,
  isReserving,
  error,
  canRetry,
  onClear,
}: CartSummaryProps): React.JSX.Element {
  return (
    <aside
      aria-label="Cart summary"
      className="border-ink bg-surface shadow-hard flex flex-col gap-4 border-2 p-5"
    >
      <div className="hazard-tape -mx-5 -mt-5 h-1.5" aria-hidden="true" />
      <h2 className="text-section font-black uppercase">Summary</h2>
      <dl className="flex flex-col gap-2 font-mono">
        <div className="flex justify-between gap-4">
          <dt className="text-ink-muted">Items</dt>
          <dd>{totalQuantity}</dd>
        </div>
        <div className="border-ink text-section flex justify-between gap-4 border-t-2 pt-2 font-black">
          <dt>Total</dt>
          <dd>{formatPaise(totalMinor)}</dd>
        </div>
      </dl>
      <p className="text-meta text-ink-muted">
        Reserving holds the items for {RESERVATION_HOLD_MINUTES} minutes while you confirm. Stock
        and prices are checked again now.
      </p>
      {error && (
        <p role="alert" className="text-danger text-meta font-semibold">
          {error}
        </p>
      )}
      <Button onClick={onReserve} disabled={isReserving}>
        {isReserving ? 'Reserving…' : canRetry ? 'Try again' : 'Reserve'}
      </Button>
      <Button variant="secondary" onClick={onClear} disabled={isReserving}>
        Empty cart
      </Button>
    </aside>
  );
}
