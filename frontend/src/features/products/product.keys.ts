/**
 * Product query keys
 *
 * Cache keys for the customer catalogue, separate from the admin ones (different data and shape).
 */

import type { ProductFilters } from './product.types';

export const productKeys = {
  all: ['products'] as const,
  list: (filters: ProductFilters) => [...productKeys.all, 'list', filters] as const,
};
