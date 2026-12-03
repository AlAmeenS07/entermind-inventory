import type { Product } from '@/generated/prisma/client';
import type { DbClient } from '@/interfaces/db/transaction-manager.interface';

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
  // Paging: rows to skip and rows to return.
  skip: number;
  take: number;
};

export type ProductPage = {
  products: Product[];
  // All matching products, not only this page.
  total: number;
};

export interface IProductRepository {
  // One page of matching products, plus how many match in total.
  findPage(filter: ProductFilter): Promise<ProductPage>;
  // Returns null when no product has this id (never throws for "missing").
  findById(id: string, db?: DbClient): Promise<Product | null>;
  create(data: CreateProductData): Promise<Product>;
  // Returns null when no product has this id (never throws for "missing").
  update(id: string, data: UpdateProductData): Promise<Product | null>;
  // Adds delta to the stock only if the new total still covers the reserved quantity and fits the
  // column. Returns false when nothing changed (unknown id, or one of those rules failed).
  adjustStock(id: string, delta: number): Promise<boolean>;
  // Holds `quantity` units for a reservation if the product is active and enough are available.
  // Returns the current unit price on success, or null when nothing was held.
  reserveStock(productId: string, quantity: number, db?: DbClient): Promise<number | null>;
  // Gives held units back (cancel or expiry): reserved -= quantity.
  releaseStock(productId: string, quantity: number, db?: DbClient): Promise<void>;
  // Held units are sold (complete): total -= quantity and reserved -= quantity.
  consumeStock(productId: string, quantity: number, db?: DbClient): Promise<void>;
}
