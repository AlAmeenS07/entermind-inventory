import type { AdminProductResponse } from '@/dtos/product.dto';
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
