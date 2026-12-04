/**
 * useUpdateProductMutation
 *
 * Saves a product's catalogue details. Every list page may show this product, so all of them refetch on success.
 */

import { type UseMutationResult, useMutation, useQueryClient } from '@tanstack/react-query';

import type { ApiError } from '@/lib/api-client';

import { adminProductApi } from './admin-product.api';
import { adminProductKeys } from './admin-product.keys';
import type { AdminProduct, UpdateProductInput } from './admin-product.types';

type UpdateProductVariables = { id: string; input: UpdateProductInput };

export function useUpdateProductMutation(): UseMutationResult<
  AdminProduct,
  ApiError,
  UpdateProductVariables
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }) => adminProductApi.update(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminProductKeys.all }),
  });
}
