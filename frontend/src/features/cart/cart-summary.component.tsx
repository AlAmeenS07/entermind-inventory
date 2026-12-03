import { Button } from '@/components/ui/button.component';
import { formatPaise } from '@/lib/money.util';

type CartSummaryProps = {
  totalQuantity: number;
  totalMinor: number;
  onClear: () => void;
};

// Totals beside the cart on desktop, below it on phones.
export function CartSummary({
  totalQuantity,
  totalMinor,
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
        Stock and prices are checked again when you reserve.
      </p>
      <Button variant="secondary" onClick={onClear}>
        Empty cart
      </Button>
    </aside>
  );
}
