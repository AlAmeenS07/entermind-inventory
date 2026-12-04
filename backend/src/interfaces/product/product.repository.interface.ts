/**
 * Product repository interface
 *
 * - Updates change only name, description, price and stock: reserved quantity is never set directly.
 * - Filters: search is part of the name (any case); no isActive means both active and inactive.
 * - findPage returns one page plus the total that match; find and update return null when missing.
 * - adjustStock: changes stock only if the new total still covers what is reserved and fits the
 *   column; false when nothing changed.
 * - reserveStock: holds units if the product is active and enough are available; returns the
 *   current unit price, or null when nothing was held.
 * - releaseStock (cancel, expiry): reserved goes down. consumeStock (complete): total and reserved
 *   both go down.
 */

import type { Product } from '@/generated/prisma/client';
import type { DbClient } from '@/interfaces/db/transaction-manager.interface';

export type CreateProductData = {
  name: string;
  description: string;
  priceMinor: number;
  totalQuantity: number;
};

export type UpdateProductData = Partial<{
  name: string;
  description: string;
  priceMinor: number;
  isActive: boolean;
}>;

export type ProductFilter = {
  search?: string;
  isActive?: boolean;
  skip: number;
  take: number;
};

export type ProductPage = {
  products: Product[];
  total: number;
};

export interface IProductRepository {
  findPage(filter: ProductFilter): Promise<ProductPage>;
  findById(id: string, db?: DbClient): Promise<Product | null>;
  create(data: CreateProductData): Promise<Product>;
  update(id: string, data: UpdateProductData): Promise<Product | null>;
  adjustStock(id: string, delta: number): Promise<boolean>;
  reserveStock(productId: string, quantity: number, db?: DbClient): Promise<number | null>;
  releaseStock(productId: string, quantity: number, db?: DbClient): Promise<void>;
  consumeStock(productId: string, quantity: number, db?: DbClient): Promise<void>;
}
