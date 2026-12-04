/**
 * Product API
 *
 * The customer catalogue. The server returns active products only.
 */

import { API_PATHS } from '@/constants/api.constants';
import { PRODUCTS_PAGE_SIZE } from '@/constants/product.constants';
import { apiGet } from '@/lib/api-client';

import type { ProductFilters, ProductList } from './product.types';

export const productApi = {
  async list({ search, page }: ProductFilters): Promise<ProductList> {
    const productList = await apiGet<ProductList>(API_PATHS.PRODUCTS, {
      search: search || undefined,
      page,
      limit: PRODUCTS_PAGE_SIZE,
    });
    return productList;
  },
};
