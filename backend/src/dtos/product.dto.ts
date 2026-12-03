import type { PaginationResponse } from './pagination.dto';

// What a customer sees: only what is needed to choose and reserve. No reserved count or status.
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

// What an admin sees about a product: stock details and status included.
export type AdminProductResponse = {
  id: string;
  name: string;
  description: string;
  priceMinor: number;
  totalQuantity: number;
  reservedQuantity: number;
  // totalQuantity - reservedQuantity: what customers can still reserve.
  availableQuantity: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};
