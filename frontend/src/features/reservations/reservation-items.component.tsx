/**
 * Reservation items
 *
 * The reserved lines, at the prices locked in when reserving.
 */

import { formatPaise } from '@/lib/money.util';

import type { ReservationItem } from './reservation.types';

type ReservationItemsProps = {
  items: ReservationItem[];
};

export function ReservationItems({ items }: ReservationItemsProps): React.JSX.Element {
  return (
    <ul
      aria-label="Reserved items"
      className="border-ink bg-surface shadow-hard border-2 lg:col-span-2"
    >
      {items.map((item) => (
        <li
          key={item.productId}
          className="border-line flex items-start justify-between gap-4 border-b p-4 last:border-b-0"
        >
          <div className="flex flex-col gap-1">
            <p className="font-semibold">{item.productName}</p>
            <p className="text-meta text-ink-muted font-mono">
              {item.quantity} × {formatPaise(item.unitPriceMinor)}
            </p>
          </div>
          <p className="font-mono font-black">{formatPaise(item.lineTotalMinor)}</p>
        </li>
      ))}
    </ul>
  );
}
