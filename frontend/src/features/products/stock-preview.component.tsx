/**
 * Stock preview
 *
 * "Stock 25 → 35" before saving, with a warning when it would drop below the reserved units.
 * delta is null while the quantity is empty or invalid. Only a hint: the server makes the final
 * check against the live numbers.
 */

import type { AdminProduct } from './admin-product.types';

type StockPreviewProps = {
  product: AdminProduct;
  delta: number | null;
};

export function StockPreview({ product, delta }: StockPreviewProps): React.JSX.Element {
  const newTotal = delta === null ? null : product.totalQuantity + delta;
  const belowReserved = newTotal !== null && newTotal < product.reservedQuantity;

  return (
    <div aria-live="polite" className="border-line flex flex-col gap-1 border-t-2 pt-3">
      <p className="font-mono">
        Stock {product.totalQuantity} → <span className="font-black">{newTotal ?? '…'}</span>
      </p>
      <p className="text-meta text-ink-muted">{product.reservedQuantity} reserved by customers.</p>
      {belowReserved && (
        <p className="text-danger text-meta font-semibold">
          Stock cannot go below the {product.reservedQuantity} reserved units.
        </p>
      )}
    </div>
  );
}
