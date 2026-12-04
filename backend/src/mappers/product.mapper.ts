/**
 * Product mappers
 *
 * Turn a database product into the customer or admin response.
 */

import type { AdminProductResponse, ProductResponse } from '@/dtos/product.dto';
import type { Product } from '@/generated/prisma/client';

export function toAdminProductResponse(product: Product): AdminProductResponse {
  const response: AdminProductResponse = {
    id: product.id,
    name: product.name,
    description: product.description,
    priceMinor: product.priceMinor,
    totalQuantity: product.totalQuantity,
    reservedQuantity: product.reservedQuantity,
    availableQuantity: product.totalQuantity - product.reservedQuantity,
    isActive: product.isActive,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  };
  return response;
}

export function toProductResponse(product: Product): ProductResponse {
  const response: ProductResponse = {
    id: product.id,
    name: product.name,
    description: product.description,
    priceMinor: product.priceMinor,
    availableQuantity: product.totalQuantity - product.reservedQuantity,
  };
  return response;
}
