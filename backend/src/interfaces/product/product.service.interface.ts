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
  // Customer catalogue: active products only, one page at a time.
  listForCustomer(query: CustomerProductsQuery): Promise<ProductListResponse>;
  listForAdmin(query: ListProductsQuery): Promise<AdminProductListResponse>;
  create(input: CreateProductRequest): Promise<AdminProductResponse>;
  update(id: string, input: UpdateProductRequest): Promise<AdminProductResponse>;
  // Inactive products are hidden from customers and cannot be newly reserved.
  setActive(id: string, isActive: boolean): Promise<AdminProductResponse>;
  // Stock never drops below what reservations already hold.
  adjustStock(id: string, delta: number): Promise<AdminProductResponse>;
}
