/**
 * Product service interface
 *
 * - Customer catalogue: active products only, one page at a time.
 * - setActive: inactive products are hidden from customers and cannot be newly reserved.
 * - adjustStock: stock never drops below what reservations already hold.
 */

import type {
  AdminProductListResponse,
  AdminProductResponse,
  ProductListResponse,
} from '@/dtos/product.dto';
import type {
  CreateProductRequest,
  CustomerProductsQuery,
  ListProductsQuery,
  UpdateProductRequest,
} from '@/schemas/product.schema';

export interface IProductService {
  listForCustomer(query: CustomerProductsQuery): Promise<ProductListResponse>;
  listForAdmin(query: ListProductsQuery): Promise<AdminProductListResponse>;
  create(input: CreateProductRequest): Promise<AdminProductResponse>;
  update(id: string, input: UpdateProductRequest): Promise<AdminProductResponse>;
  setActive(id: string, isActive: boolean): Promise<AdminProductResponse>;
  adjustStock(id: string, delta: number): Promise<AdminProductResponse>;
}
