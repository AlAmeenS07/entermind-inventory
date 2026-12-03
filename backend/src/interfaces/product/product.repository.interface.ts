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

export interface IProductRepository {
  findAll(filter: ProductFilter): Promise<Product[]>;
  create(data: CreateProductData): Promise<Product>;
  // Returns null when no product has this id (never throws for "missing").
  update(id: string, data: UpdateProductData): Promise<Product | null>;
}
