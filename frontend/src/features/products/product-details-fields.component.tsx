/**
 * Product details fields
 *
 * Name, description and price: shared by the add and edit dialogs (read from the parent form).
 */

import { useFormContext } from 'react-hook-form';

import { TextAreaField } from '@/components/ui/text-area-field.component';
import { TextField } from '@/components/ui/text-field.component';

import type { ProductDetailsFormValues } from './admin-product.schema';

export function ProductDetailsFields(): React.JSX.Element {
  const {
    register,
    formState: { errors },
  } = useFormContext<ProductDetailsFormValues>();

  return (
    <>
      <TextField
        label="Name"
        autoComplete="off"
        error={errors.name?.message}
        {...register('name')}
      />
      <TextAreaField
        label="Description (optional)"
        error={errors.description?.message}
        {...register('description')}
      />
      <TextField
        label="Price (₹)"
        inputMode="decimal"
        placeholder="499.00"
        error={errors.price?.message}
        {...register('price')}
      />
    </>
  );
}
