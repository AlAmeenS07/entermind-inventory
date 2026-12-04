/**
 * Cart item
 *
 * One cart line. On phones: name and line total on top, stepper and Remove below.
 * problem shows why the last reserve failed because of this line (for example "Only 2 left…").
 */

import { Button } from '@/components/ui/button.component';
import { QuantityStepper } from '@/components/ui/quantity-stepper.component';
import { formatPaise } from '@/lib/money.util';

import type { CartItem as CartItemData } from './cart.types';

type CartItemProps = {
  item: CartItemData;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
  problem?: string;
};

export function CartItem({
  item,
  onQuantityChange,
  onRemove,
  problem,
}: CartItemProps): React.JSX.Element {
  const lineTotal = formatPaise(item.priceMinor * item.quantity);

  return (
    <li className="border-line flex flex-col gap-3 border-b p-4 last:border-b-0 sm:flex-row sm:items-center sm:gap-6">
      <div className="flex items-start justify-between gap-4 sm:flex-1">
        <div className="flex flex-col gap-1">
          <p className="font-semibold">{item.name}</p>
          <p className="text-meta text-ink-muted font-mono">{formatPaise(item.priceMinor)} each</p>
          {problem && (
            <p role="alert" className="text-danger text-meta font-semibold">
              {problem}
            </p>
          )}
          {!problem && item.quantity >= item.availableQuantity && (
            <p className="text-tag text-ink-muted font-mono tracking-widest uppercase">
              Only {item.availableQuantity} available
            </p>
          )}
        </div>
        <p className="font-mono font-black sm:hidden">{lineTotal}</p>
      </div>
      <div className="flex items-center justify-between gap-4">
        <QuantityStepper
          value={item.quantity}
          min={1}
          max={item.availableQuantity}
          label={`Quantity of ${item.name}`}
          onChange={onQuantityChange}
        />
        <p className="hidden w-32 text-right font-mono font-black sm:block">{lineTotal}</p>
        <Button variant="secondary" aria-label={`Remove ${item.name}`} onClick={onRemove}>
          Remove
        </Button>
      </div>
    </li>
  );
}
