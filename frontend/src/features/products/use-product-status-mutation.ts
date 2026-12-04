/**
 * useProductStatusMutation
 *
 * Activates or deactivates a product. Every list page may show this product, so all of them refetch on success.
 */

import { type UseMutationResult, useMutation, useQueryClient } from '@tanstack/react-query';

import type { ApiError } from '@/lib/api-client';

import { adminProductApi } from './admin-product.api';
import { adminProductKeys } from './admin-product.keys';
import type { AdminProduct } from './admin-product.types';

type ProductStatusVariables = { id: string; isActive: boolean };

export function useProductStatusMutation(): UseMutationResult<
  AdminProduct,
  ApiError,
  ProductStatusVariables
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, isActive }) => adminProductApi.setActive(id, isActive),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminProductKeys.all }),
  });
}
