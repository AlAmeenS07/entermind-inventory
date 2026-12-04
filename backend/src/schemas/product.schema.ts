/**
 * Product schemas
 *
 * Request validation for the product endpoints.
 * - Money is in integer minor units (paise), like the database column: no floating-point rounding.
 * - Lists: an optional name search (blank means no search) and paging; query values arrive as
 *   text, so they are converted to numbers.
 * - create sets the starting stock; later changes go through the stock adjustment, which protects
 *   units already held.
 * - update changes catalogue details only; stock and status have their own endpoints.
 * - Stock adjustment is a change, not a new total ("+10 arrived", "-2 damaged"). The database
 *   applies it to the current value, so two admins adjusting at once never overwrite each other.
 */

import { z } from 'zod';

import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from '@/constants/pagination.constants';
import {
  POSTGRES_INT_MAX,
  PRODUCT_DESCRIPTION_MAX_LENGTH,
  PRODUCT_NAME_MAX_LENGTH,
  ProductStatusFilter,
} from '@/constants/product.constants';

const nameSchema = z.string().trim().min(1).max(PRODUCT_NAME_MAX_LENGTH);
const descriptionSchema = z.string().trim().max(PRODUCT_DESCRIPTION_MAX_LENGTH);
const priceMinorSchema = z.number().int().min(0).max(POSTGRES_INT_MAX);

export const productIdParamsSchema = z.object({ id: z.uuid() });
export type ProductIdParams = z.infer<typeof productIdParamsSchema>;

const searchSchema = z
  .string()
  .trim()
  .max(PRODUCT_NAME_MAX_LENGTH)
  .optional()
  .transform((search) => search || undefined);

const pageSchema = z.coerce.number().int().min(1).default(DEFAULT_PAGE);
const limitSchema = z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE);

export const listProductsQuerySchema = z.object({
  search: searchSchema,
  status: z.enum(ProductStatusFilter).default(ProductStatusFilter.ALL),
  page: pageSchema,
  limit: limitSchema,
});
export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;

export const customerProductsQuerySchema = z.object({
  search: searchSchema,
  page: pageSchema,
  limit: limitSchema,
});
export type CustomerProductsQuery = z.infer<typeof customerProductsQuerySchema>;

export const createProductSchema = z.object({
  name: nameSchema,
  description: descriptionSchema.default(''),
  priceMinor: priceMinorSchema,
  totalQuantity: z.number().int().min(0).max(POSTGRES_INT_MAX),
});
export type CreateProductRequest = z.infer<typeof createProductSchema>;

export const updateProductSchema = z
  .object({
    name: nameSchema,
    description: descriptionSchema,
    priceMinor: priceMinorSchema,
  })
  .partial()
  .refine((body) => Object.keys(body).length > 0, 'Provide at least one field to update');
export type UpdateProductRequest = z.infer<typeof updateProductSchema>;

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
