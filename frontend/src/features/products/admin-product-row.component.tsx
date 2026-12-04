/**
 * Admin product row
 *
 * One product in the admin table (ui.md responsive tables):
 * - Below 640px each cell becomes a "Label: value" line.
 * - From 640 to 768px, the narrowest table width, the padding is tighter and the actions stack.
 * - From 640 to 1280px Stock and Reserved are hidden, so the table fits beside the sidebar;
 *   Available (stock - reserved) stays. Phones and wide screens show every column.
 */

import { Button } from '@/components/ui/button.component';
import { Switch } from '@/components/ui/switch.component';
import { formatPaise } from '@/lib/money.util';

import type { AdminProduct } from './admin-product.types';

type AdminProductRowProps = {
  product: AdminProduct;
  onEdit: (product: AdminProduct) => void;
  onAdjustStock: (product: AdminProduct) => void;
  onToggleActive: (product: AdminProduct, isActive: boolean) => void;
  isStatusPending: boolean;
};

const CELL =
  'px-4 py-3 sm:max-md:px-3 max-sm:flex max-sm:justify-between max-sm:gap-4 max-sm:py-1.5';
const MOBILE_LABEL = 'text-tag text-ink-muted font-mono tracking-widest uppercase sm:hidden';
const TABLET_HIDDEN = 'sm:max-xl:hidden';

export function AdminProductRow({
  product,
  onEdit,
  onAdjustStock,
  onToggleActive,
  isStatusPending,
}: AdminProductRowProps): React.JSX.Element {
  return (
    <tr
      className={`border-line border-b last:border-b-0 max-sm:block max-sm:py-3 ${
        product.isActive ? '' : 'text-ink-muted'
      }`}
    >
      <td className={CELL}>
        <span className="block font-semibold">{product.name}</span>
        {product.description && (
          <span className="text-meta text-ink-muted line-clamp-1 max-sm:hidden">
            {product.description}
          </span>
        )}
      </td>
      <td className={`${CELL} font-mono whitespace-nowrap sm:text-right`}>
        <span className={MOBILE_LABEL}>Price</span>
        {formatPaise(product.priceMinor)}
      </td>
      <td className={`${CELL} font-mono sm:text-right ${TABLET_HIDDEN}`}>
        <span className={MOBILE_LABEL}>Stock</span>
        {product.totalQuantity}
      </td>
      <td className={`${CELL} font-mono sm:text-right ${TABLET_HIDDEN}`}>
        <span className={MOBILE_LABEL}>Reserved</span>
        {product.reservedQuantity}
      </td>
      <td className={`${CELL} font-mono font-black whitespace-nowrap sm:text-right`}>
        <span className={MOBILE_LABEL}>Available</span>
        {product.availableQuantity === 0 ? 'Out of stock' : product.availableQuantity}
      </td>
      <td className={CELL}>
        <span className={MOBILE_LABEL}>Status</span>
        <Switch
          checked={product.isActive}
          label={`${product.name} active`}
          onChange={(isActive) => onToggleActive(product, isActive)}
          disabled={isStatusPending}
        />
      </td>
      <td className={`${CELL} max-sm:pt-3`}>
        <div className="flex gap-2 max-sm:w-full sm:justify-end sm:max-md:flex-col">
          <Button variant="secondary" className="max-sm:flex-1" onClick={() => onEdit(product)}>
            Edit
          </Button>
          <Button
            variant="secondary"
            className="max-sm:flex-1"
            onClick={() => onAdjustStock(product)}
          >
            Stock
          </Button>
        </div>
      </td>
    </tr>
  );
}
