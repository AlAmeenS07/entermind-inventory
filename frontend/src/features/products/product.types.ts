/**
 * Product types
 *
 * Mirror the backend DTOs (backend/src/dtos/product.dto.ts, pagination.dto.ts): update both together.
 * A customer sees no stock internals, only what can still be reserved. Prices are integer paise
 * (₹4,499.00 is 449900). The catalogue filters live in the URL (?search=&page=).
 */

export type Product = {
  id: string;
  name: string;
  description: string;
  priceMinor: number;
  availableQuantity: number;
};

export type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type ProductList = {
  products: Product[];
  pagination: Pagination;
};

export type ProductFilters = {
  search: string;
  page: number;
};
