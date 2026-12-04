/**
 * useAdminProductsQuery
 *
 * One page of the admin product list. Keeps showing the current page while the next one loads, so the list does not
 * flash empty.
 */

import { keepPreviousData, type UseQueryResult, useQuery } from '@tanstack/react-query';

import type { ApiError } from '@/lib/api-client';

import { adminProductApi } from './admin-product.api';
import { adminProductKeys } from './admin-product.keys';
import type { AdminProductFilters, AdminProductList } from './admin-product.types';

export function useAdminProductsQuery(
  filters: AdminProductFilters,
): UseQueryResult<AdminProductList, ApiError> {
  return useQuery({
    queryKey: adminProductKeys.list(filters),
    queryFn: () => adminProductApi.list(filters),
    placeholderData: keepPreviousData,
  });
}
