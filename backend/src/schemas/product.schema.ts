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
// Money in integer minor units (paise), like the database column: no floating-point rounding.
const priceMinorSchema = z.number().int().min(0).max(POSTGRES_INT_MAX);

export const productIdParamsSchema = z.object({ id: z.uuid() });
export type ProductIdParams = z.infer<typeof productIdParamsSchema>;

// Optional name search for both product lists; an empty or blank search means "no search".
const searchSchema = z
  .string()
  .trim()
  .max(PRODUCT_NAME_MAX_LENGTH)
  .optional()
  .transform((search) => search || undefined);

// Shared paging for both lists. Query values arrive as text, so they are converted to numbers.
const pageSchema = z.coerce.number().int().min(1).default(DEFAULT_PAGE);
const limitSchema = z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE);

// GET /admin/products?search=key&status=active&page=1&limit=20
export const listProductsQuerySchema = z.object({
  search: searchSchema,
  status: z.enum(ProductStatusFilter).default(ProductStatusFilter.ALL),
  page: pageSchema,
  limit: limitSchema,
});
export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;

// GET /products?search=mouse&page=2&limit=20 (customer catalogue)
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
