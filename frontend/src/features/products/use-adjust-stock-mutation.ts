/**
 * useAdjustStockMutation
 *
 * Adds or removes stock. Every list page may show this product, so all of them refetch on success.
 */

import { type UseMutationResult, useMutation, useQueryClient } from '@tanstack/react-query';

import type { ApiError } from '@/lib/api-client';

import { adminProductApi } from './admin-product.api';
import { adminProductKeys } from './admin-product.keys';
import type { AdminProduct } from './admin-product.types';

type AdjustStockVariables = { id: string; delta: number };

export function useAdjustStockMutation(): UseMutationResult<
  AdminProduct,
  ApiError,
  AdjustStockVariables
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, delta }) => adminProductApi.adjustStock(id, delta),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminProductKeys.all }),
  });
}
