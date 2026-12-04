/**
 * Admin product types
 *
 * Mirror the backend DTOs (backend/src/dtos/product.dto.ts): update both together.
 * Prices are integer paise (₹4,499.00 is 449900). The list filters live in the URL
 * (?search=&status=&page=).
 */

import type { Pagination } from './product.types';

export type AdminProduct = {
  id: string;
  name: string;
  description: string;
  priceMinor: number;
  totalQuantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AdminProductList = {
  products: AdminProduct[];
  pagination: Pagination;
};

export const ProductStatusFilter = {
  ALL: 'all',
  ACTIVE: 'active',
  INACTIVE: 'inactive',
} as const;

export type ProductStatusFilter = (typeof ProductStatusFilter)[keyof typeof ProductStatusFilter];

export type AdminProductFilters = {
  search: string;
  status: ProductStatusFilter;
  page: number;
};

export type UpdateProductInput = {
  name: string;
  description: string;
  priceMinor: number;
};

export type CreateProductInput = UpdateProductInput & {
  totalQuantity: number;
};
