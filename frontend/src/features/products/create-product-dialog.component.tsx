/**
 * Create product dialog
 *
 * Adds a product with its starting stock. Server field errors that share a name with a form
 * field are shown under that field.
 */

import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button.component';
import { Dialog } from '@/components/ui/dialog.component';
import { DialogActions } from '@/components/ui/dialog-actions.component';
import { FormError } from '@/components/ui/form-error.component';
import { TextField } from '@/components/ui/text-field.component';
import { ApiError } from '@/lib/api-client';
import { applyApiErrorToForm } from '@/lib/form-errors.util';

import {
  type CreateProductFormValues,
  createProductSchema,
  toCreateProductInput,
} from './admin-product.schema';
import { ProductDetailsFields } from './product-details-fields.component';
import { useCreateProductMutation } from './use-create-product-mutation';

type CreateProductDialogProps = {
  onClose: () => void;
  onDone: (message: string) => void;
};

const SERVER_FIELDS = ['name', 'description'] as const;

const EMPTY_PRODUCT: CreateProductFormValues = {
  name: '',
  description: '',
  price: '',
  initialStock: '0',
};

export function CreateProductDialog({
  onClose,
  onDone,
}: CreateProductDialogProps): React.JSX.Element {
  const createProduct = useCreateProductMutation();
  const form = useForm<CreateProductFormValues>({
    resolver: zodResolver(createProductSchema),
    defaultValues: EMPTY_PRODUCT,
  });
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = form;

  const onSubmit = handleSubmit(async (values) => {
    try {
      const product = await createProduct.mutateAsync(toCreateProductInput(values));
      onDone(`${product.name} was added.`);
    } catch (error) {
      if (error instanceof ApiError) {
        applyApiErrorToForm(error, setError, SERVER_FIELDS);
      }
    }
  });

  return (
    <Dialog open title="Add product" onClose={onClose} busy={isSubmitting}>
      <FormProvider {...form}>
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <FormError message={errors.root?.server?.message} />
          <ProductDetailsFields />
          <TextField
            label="Starting stock"
            inputMode="numeric"
            error={errors.initialStock?.message}
            {...register('initialStock')}
          />
          <DialogActions>
            <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Adding…' : 'Add product'}
            </Button>
          </DialogActions>
        </form>
      </FormProvider>
    </Dialog>
  );
}
