import { keepPreviousData, type UseQueryResult, useQuery } from '@tanstack/react-query';

import type { ApiError } from '@/lib/api-client';

import { productApi } from './product.api';
import { productKeys } from './product.keys';
import type { ProductFilters, ProductList } from './product.types';

export function useProductsQuery(filters: ProductFilters): UseQueryResult<ProductList, ApiError> {
  return useQuery({
    queryKey: productKeys.list(filters),
    queryFn: () => productApi.list(filters),
    // Keeps showing the current page while the next one loads, so the table does not flash empty.
    placeholderData: keepPreviousData,
  });
}
