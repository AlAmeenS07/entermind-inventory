/**
 * Admin product table
 *
 * The admin product table. Like the rows, Stock and Reserved are hidden from 640 to 1280px.
 * pendingStatusId is the product whose status is being saved, so only its switch is disabled.
 */

import type { AdminProduct } from './admin-product.types';
import { AdminProductRow } from './admin-product-row.component';

type AdminProductTableProps = {
  products: AdminProduct[];
  onEdit: (product: AdminProduct) => void;
  onAdjustStock: (product: AdminProduct) => void;
  onToggleActive: (product: AdminProduct, isActive: boolean) => void;
  pendingStatusId: string | null;
};

const HEADING =
  'text-tag px-4 py-3 sm:max-md:px-3 font-mono font-semibold tracking-widest uppercase';
const TABLET_HIDDEN = 'sm:max-xl:hidden';

export function AdminProductTable({
  products,
  pendingStatusId,
  ...rowHandlers
}: AdminProductTableProps): React.JSX.Element {
  return (
    <div className="border-ink bg-surface shadow-hard border-2">
      <table className="w-full border-collapse max-sm:block">
        <caption className="sr-only">Products</caption>
        <thead className="border-ink bg-paper border-b-2 max-sm:sr-only">
          <tr>
            <th scope="col" className={`${HEADING} text-left`}>
              Product
            </th>
            <th scope="col" className={`${HEADING} text-right`}>
              Price
            </th>
            <th scope="col" className={`${HEADING} text-right ${TABLET_HIDDEN}`}>
              Stock
            </th>
            <th scope="col" className={`${HEADING} text-right ${TABLET_HIDDEN}`}>
              Reserved
            </th>
            <th scope="col" className={`${HEADING} text-right`}>
              Available
            </th>
            <th scope="col" className={`${HEADING} text-left`}>
              Status
            </th>
            <th scope="col" className={HEADING}>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="max-sm:block">
          {products.map((product) => (
            <AdminProductRow
              key={product.id}
              product={product}
              isStatusPending={pendingStatusId === product.id}
              {...rowHandlers}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
