/**
 * Edit product dialog
 *
 * Edits the catalogue details only; stock has its own dialog, which protects reserved units.
 * Save stays disabled until something changes. Server field errors are shown under their field.
 */

import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button.component';
import { Dialog } from '@/components/ui/dialog.component';
import { DialogActions } from '@/components/ui/dialog-actions.component';
import { FormError } from '@/components/ui/form-error.component';
import { ApiError } from '@/lib/api-client';
import { applyApiErrorToForm } from '@/lib/form-errors.util';
import { paiseToRupees } from '@/lib/money.util';

import {
  type ProductDetailsFormValues,
  productDetailsSchema,
  toUpdateProductInput,
} from './admin-product.schema';
import type { AdminProduct } from './admin-product.types';
import { ProductDetailsFields } from './product-details-fields.component';
import { useUpdateProductMutation } from './use-update-product-mutation';

type EditProductDialogProps = {
  product: AdminProduct;
  onClose: () => void;
  onDone: (message: string) => void;
};

const SERVER_FIELDS = ['name', 'description'] as const;

export function EditProductDialog({
  product,
  onClose,
  onDone,
}: EditProductDialogProps): React.JSX.Element {
  const updateProduct = useUpdateProductMutation();
  const form = useForm<ProductDetailsFormValues>({
    resolver: zodResolver(productDetailsSchema),
    defaultValues: {
      name: product.name,
      description: product.description,
      price: paiseToRupees(product.priceMinor),
    },
  });
  const {
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = form;

  const onSubmit = handleSubmit(async (values) => {
    try {
      const input = toUpdateProductInput(values);
      const updated = await updateProduct.mutateAsync({ id: product.id, input });
      onDone(`${updated.name} was updated.`);
    } catch (error) {
      if (error instanceof ApiError) {
        applyApiErrorToForm(error, setError, SERVER_FIELDS);
      }
    }
  });

  return (
    <Dialog open title="Edit product" onClose={onClose} busy={isSubmitting}>
      <FormProvider {...form}>
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <FormError message={errors.root?.server?.message} />
          <ProductDetailsFields />
          <DialogActions>
            <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || !isDirty}>
              {isSubmitting ? 'Saving…' : 'Save changes'}
            </Button>
          </DialogActions>
        </form>
      </FormProvider>
    </Dialog>
  );
}
