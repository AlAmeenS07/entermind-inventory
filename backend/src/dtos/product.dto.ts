/**
 * Product DTOs
 *
 * - Customer view: only what is needed to choose and reserve (no reserved count, no status).
 * - Admin view: full stock details and status.
 * availableQuantity is always totalQuantity - reservedQuantity.
 */

import type { PaginationResponse } from './pagination.dto';

export type ProductResponse = {
  id: string;
  name: string;
  description: string;
  priceMinor: number;
  availableQuantity: number;
};

export type ProductListResponse = {
  products: ProductResponse[];
  pagination: PaginationResponse;
};

export type AdminProductListResponse = {
  products: AdminProductResponse[];
  pagination: PaginationResponse;
};

export type AdminProductResponse = {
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
