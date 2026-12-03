import type { ProductFilters } from './product.types';

// Cache keys for the customer catalogue, separate from the admin ones (different data and shape).
export const productKeys = {
  all: ['products'] as const,
  list: (filters: ProductFilters) => [...productKeys.all, 'list', filters] as const,
};
