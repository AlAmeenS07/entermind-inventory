import type { Product } from '@/generated/prisma/client';

export type CreateProductData = {
  name: string;
  description: string;
  priceMinor: number;
  totalQuantity: number;
};

// Only the fields an update may change; reserved quantity is never set from here.
export type UpdateProductData = Partial<{
  name: string;
  description: string;
  priceMinor: number;
  isActive: boolean;
}>;

export type ProductFilter = {
  // Part of the name, case-insensitive.
  search?: string;
  // Omitted: both active and inactive products.
  isActive?: boolean;
};

export type ActiveProductFilter = {
  // Part of the name, case-insensitive.
  search?: string;
  skip: number;
  take: number;
};

export type ProductPage = {
  products: Product[];
  // All matching products, not only this page.
  total: number;
};

export interface IProductRepository {
  findActive(filter: ActiveProductFilter): Promise<ProductPage>;
  findAll(filter: ProductFilter): Promise<Product[]>;
  // Returns null when no product has this id (never throws for "missing").
  findById(id: string): Promise<Product | null>;
  create(data: CreateProductData): Promise<Product>;
  // Returns null when no product has this id (never throws for "missing").
  update(id: string, data: UpdateProductData): Promise<Product | null>;
  // Adds delta to the stock only if the new total still covers the reserved quantity and fits the
  // column. Returns false when nothing changed (unknown id, or one of those rules failed).
  adjustStock(id: string, delta: number): Promise<boolean>;
}
