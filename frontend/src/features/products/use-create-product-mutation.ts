/**
 * useCreateProductMutation
 *
 * Adds a product. Every list page may show this product, so all of them refetch on success.
 */

import { type UseMutationResult, useMutation, useQueryClient } from '@tanstack/react-query';

import type { ApiError } from '@/lib/api-client';

import { adminProductApi } from './admin-product.api';
import { adminProductKeys } from './admin-product.keys';
import type { AdminProduct, CreateProductInput } from './admin-product.types';

export function useCreateProductMutation(): UseMutationResult<
  AdminProduct,
  ApiError,
  CreateProductInput
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminProductApi.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminProductKeys.all }),
  });
}
