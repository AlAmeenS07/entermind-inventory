/**
 * useProductsQuery
 *
 * One page of the customer catalogue. Keeps showing the current page while the next one loads, so the list does not
 * flash empty.
 */

import { keepPreviousData, type UseQueryResult, useQuery } from '@tanstack/react-query';

import type { ApiError } from '@/lib/api-client';

import { productApi } from './product.api';
import { productKeys } from './product.keys';
import type { ProductFilters, ProductList } from './product.types';

export function useProductsQuery(filters: ProductFilters): UseQueryResult<ProductList, ApiError> {
  return useQuery({
    queryKey: productKeys.list(filters),
    queryFn: () => productApi.list(filters),
    placeholderData: keepPreviousData,
  });
}
