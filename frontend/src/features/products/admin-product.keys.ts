/**
 * Admin product query keys
 *
 * Cache keys for admin product data. Every write invalidates `all`, so each list page refetches.
 */

import type { AdminProductFilters } from './admin-product.types';

export const adminProductKeys = {
  all: ['admin-products'] as const,
  list: (filters: AdminProductFilters) => [...adminProductKeys.all, 'list', filters] as const,
};
