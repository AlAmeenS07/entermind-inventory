/**
 * Adjust stock dialog
 *
 * "10 arrived" / "2 damaged": sends a change, not a new total, and shows the resulting stock
 * before saving.
 */

import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button.component';
import { Dialog } from '@/components/ui/dialog.component';
import { DialogActions } from '@/components/ui/dialog-actions.component';
import { FormError } from '@/components/ui/form-error.component';
import { SegmentedControl } from '@/components/ui/segmented-control.component';
import { TextField } from '@/components/ui/text-field.component';
import { ApiError } from '@/lib/api-client';
import { applyApiErrorToForm } from '@/lib/form-errors.util';

import {
  type AdjustStockFormValues,
  adjustStockSchema,
  StockDirection,
  toStockDelta,
} from './admin-product.schema';
import type { AdminProduct } from './admin-product.types';
import { StockPreview } from './stock-preview.component';
import { useAdjustStockMutation } from './use-adjust-stock-mutation';

type AdjustStockDialogProps = {
  product: AdminProduct;
  onClose: () => void;
  onDone: (message: string) => void;
};

const DIRECTION_OPTIONS = [
  { value: StockDirection.ADD, label: 'Add' },
  { value: StockDirection.REMOVE, label: 'Remove' },
] as const;

export function AdjustStockDialog({
  product,
  onClose,
  onDone,
}: AdjustStockDialogProps): React.JSX.Element {
  const adjustStock = useAdjustStockMutation();
  const {
    control,
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<AdjustStockFormValues>({
    resolver: zodResolver(adjustStockSchema),
    defaultValues: { direction: StockDirection.ADD, quantity: '' },
  });

  const parsed = adjustStockSchema.safeParse(watch());
  const delta = parsed.success ? toStockDelta(parsed.data) : null;
  const belowReserved = delta !== null && product.totalQuantity + delta < product.reservedQuantity;

  const onSubmit = handleSubmit(async (values) => {
    try {
      const updated = await adjustStock.mutateAsync({
        id: product.id,
        delta: toStockDelta(values),
      });
      onDone(`${updated.name} stock is now ${updated.totalQuantity}.`);
    } catch (error) {
      if (error instanceof ApiError) {
        applyApiErrorToForm(error, setError, []);
      }
    }
  });

  return (
    <Dialog open title={`Adjust stock · ${product.name}`} onClose={onClose} busy={isSubmitting}>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <FormError message={errors.root?.server?.message} />
        <Controller
          control={control}
          name="direction"
          render={({ field }) => (
            <SegmentedControl
              label="Change"
              options={DIRECTION_OPTIONS}
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
        <TextField
          label="Quantity"
          inputMode="numeric"
          placeholder="10"
          error={errors.quantity?.message}
          {...register('quantity')}
        />
        <StockPreview product={product} delta={delta} />
        <DialogActions>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting || belowReserved}>
            {isSubmitting ? 'Saving…' : 'Save stock'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
