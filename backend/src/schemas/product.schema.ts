import { z } from 'zod';

import {
  POSTGRES_INT_MAX,
  PRODUCT_DESCRIPTION_MAX_LENGTH,
  PRODUCT_NAME_MAX_LENGTH,
  ProductStatusFilter,
} from '@/constants/product.constants';

const nameSchema = z.string().trim().min(1).max(PRODUCT_NAME_MAX_LENGTH);
const descriptionSchema = z.string().trim().max(PRODUCT_DESCRIPTION_MAX_LENGTH);
// Money in integer minor units (paise), like the database column: no floating-point rounding.
const priceMinorSchema = z.number().int().min(0).max(POSTGRES_INT_MAX);

export const productIdParamsSchema = z.object({ id: z.uuid() });
export type ProductIdParams = z.infer<typeof productIdParamsSchema>;

// GET /admin/products?search=key&status=active. Both optional; an empty search means "no search".
export const listProductsQuerySchema = z.object({
  search: z
    .string()
    .trim()
    .max(PRODUCT_NAME_MAX_LENGTH)
    .optional()
    .transform((search) => search || undefined),
  status: z.enum(ProductStatusFilter).default(ProductStatusFilter.ALL),
});
export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;

export const createProductSchema = z.object({
  name: nameSchema,
  description: descriptionSchema.default(''),
  priceMinor: priceMinorSchema,
  // Starting stock. Later changes go through the stock-adjustment endpoint, which protects
  // quantities already held by reservations.
  totalQuantity: z.number().int().min(0).max(POSTGRES_INT_MAX),
});
export type CreateProductRequest = z.infer<typeof createProductSchema>;

// Partial update of the catalogue details. Stock and status have their own endpoints.
export const updateProductSchema = z
  .object({
    name: nameSchema,
    description: descriptionSchema,
    priceMinor: priceMinorSchema,
  })
  .partial()
  .refine((body) => Object.keys(body).length > 0, 'Provide at least one field to update');
export type UpdateProductRequest = z.infer<typeof updateProductSchema>;

// A change, not a new total: "+10 arrived" or "-2 damaged". The database applies it to the
// current value, so two admins adjusting at the same time never overwrite each other.
export const adjustStockSchema = z.object({
  delta: z
    .number()
    .int()
    .min(-POSTGRES_INT_MAX)
    .max(POSTGRES_INT_MAX)
    .refine((delta) => delta !== 0, 'Delta cannot be 0'),
});
export type AdjustStockRequest = z.infer<typeof adjustStockSchema>;

export const updateProductStatusSchema = z.object({ isActive: z.boolean() });
export type UpdateProductStatusRequest = z.infer<typeof updateProductStatusSchema>;
