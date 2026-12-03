// Mirror the backend DTOs (backend/src/dtos/product.dto.ts, pagination.dto.ts): update both together.

export type AdminProduct = {
  id: string;
  name: string;
  description: string;
  // Integer paise: ₹4,499.00 is 449900.
  priceMinor: number;
  totalQuantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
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

// The list filters, kept in the URL (?search=&status=&page=).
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
