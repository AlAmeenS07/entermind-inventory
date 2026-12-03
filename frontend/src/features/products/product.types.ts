// Mirror the backend DTOs (backend/src/dtos/product.dto.ts, pagination.dto.ts): update both together.

// What a customer sees about a product: no stock internals, only what can still be reserved.
export type Product = {
  id: string;
  name: string;
  description: string;
  // Integer paise: ₹4,499.00 is 449900.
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

// The catalogue filters, kept in the URL (?search=&page=).
export type ProductFilters = {
  search: string;
  page: number;
};
