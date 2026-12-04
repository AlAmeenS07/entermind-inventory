/**
 * Admin product dialogs
 *
 * Renders whichever dialog is open: add, edit, adjust stock or deactivate. Each opens fresh, so a
 * form never shows the last product's values.
 */

import { ConfirmDialog } from '@/components/ui/confirm-dialog.component';

import { AdjustStockDialog } from './adjust-stock-dialog.component';
import type { AdminProduct } from './admin-product.types';
import { CreateProductDialog } from './create-product-dialog.component';
import { EditProductDialog } from './edit-product-dialog.component';
import { useProductStatusMutation } from './use-product-status-mutation';

export type ProductDialogState =
  | { type: 'create' }
  | { type: 'edit'; product: AdminProduct }
  | { type: 'stock'; product: AdminProduct }
  | { type: 'deactivate'; product: AdminProduct }
  | null;

type AdminProductDialogsProps = {
  dialog: ProductDialogState;
  onClose: () => void;
  onDone: (message: string) => void;
  onError: (message: string) => void;
};

export function AdminProductDialogs({
  dialog,
  onClose,
  onDone,
  onError,
}: AdminProductDialogsProps): React.JSX.Element | null {
  const deactivate = useProductStatusMutation();

  switch (dialog?.type) {
    case 'create':
      return <CreateProductDialog onClose={onClose} onDone={onDone} />;
    case 'edit':
      return <EditProductDialog product={dialog.product} onClose={onClose} onDone={onDone} />;
    case 'stock':
      return <AdjustStockDialog product={dialog.product} onClose={onClose} onDone={onDone} />;
    case 'deactivate':
      return (
        <ConfirmDialog
          open
          title={`Deactivate ${dialog.product.name}?`}
          message="Customers will no longer see it or be able to reserve it. Reservations already made stay valid."
          confirmLabel="Deactivate"
          pendingLabel="Deactivating…"
          isPending={deactivate.isPending}
          onCancel={onClose}
          onConfirm={() =>
            deactivate.mutate(
              { id: dialog.product.id, isActive: false },
              {
                onSuccess: (product) => onDone(`${product.name} is now inactive.`),
                onError: (error) => onError(error.message),
              },
            )
          }
        />
      );
    default:
      return null;
  }
}
