import type { AdminProductResponse } from '@/dtos/product.dto';
import type {
  CreateProductRequest,
  ListProductsQuery,
  UpdateProductRequest,
} from '@/schemas/product.schema';

export interface IProductService {
  listForAdmin(query: ListProductsQuery): Promise<AdminProductResponse[]>;
  create(input: CreateProductRequest): Promise<AdminProductResponse>;
  update(id: string, input: UpdateProductRequest): Promise<AdminProductResponse>;
  // Inactive products are hidden from customers and cannot be newly reserved.
  setActive(id: string, isActive: boolean): Promise<AdminProductResponse>;
  // Stock never drops below what reservations already hold.
  adjustStock(id: string, delta: number): Promise<AdminProductResponse>;
}
