/**
 * Admin product form schemas
 *
 * Form values stay text (what the inputs hold) and are converted to API numbers on submit.
 * The rules match the backend (backend/src/schemas/product.schema.ts), with friendly messages.
 * Stock forms take "Add 10" or "Remove 3": always a positive amount, and the direction gives
 * the sign of the delta.
 */

import { z } from 'zod';

import {
  POSTGRES_INT_MAX,
  PRODUCT_DESCRIPTION_MAX_LENGTH,
  PRODUCT_NAME_MAX_LENGTH,
} from '@/constants/product.constants';
import { RUPEE_AMOUNT_PATTERN, rupeesToPaise } from '@/lib/money.util';

import type { CreateProductInput, UpdateProductInput } from './admin-product.types';

const WHOLE_NUMBER_PATTERN = /^\d+$/;

const priceSchema = z
  .string()
  .trim()
  .regex(RUPEE_AMOUNT_PATTERN, 'Enter a price like 499 or 499.50')
  .refine((price) => rupeesToPaise(price) <= POSTGRES_INT_MAX, 'This price is too high');

export const productDetailsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Enter a product name')
    .max(PRODUCT_NAME_MAX_LENGTH, `Use at most ${PRODUCT_NAME_MAX_LENGTH} characters`),
  description: z
    .string()
    .trim()
    .max(
      PRODUCT_DESCRIPTION_MAX_LENGTH,
      `Use at most ${PRODUCT_DESCRIPTION_MAX_LENGTH} characters`,
    ),
  price: priceSchema,
});
export type ProductDetailsFormValues = z.infer<typeof productDetailsSchema>;

export const createProductSchema = productDetailsSchema.extend({
  initialStock: z
    .string()
    .trim()
    .regex(WHOLE_NUMBER_PATTERN, 'Enter a whole number, like 0 or 25')
    .refine((stock) => Number(stock) <= POSTGRES_INT_MAX, 'This number is too high'),
});
export type CreateProductFormValues = z.infer<typeof createProductSchema>;

export const StockDirection = {
  ADD: 'add',
  REMOVE: 'remove',
} as const;
export type StockDirection = (typeof StockDirection)[keyof typeof StockDirection];

export const adjustStockSchema = z.object({
  direction: z.enum(StockDirection),
  quantity: z
    .string()
    .trim()
    .regex(WHOLE_NUMBER_PATTERN, 'Enter a whole number, like 5')
    .refine((quantity) => Number(quantity) > 0, 'Enter at least 1')
    .refine((quantity) => Number(quantity) <= POSTGRES_INT_MAX, 'This number is too high'),
});
export type AdjustStockFormValues = z.infer<typeof adjustStockSchema>;

export function toUpdateProductInput(values: ProductDetailsFormValues): UpdateProductInput {
  const input: UpdateProductInput = {
    name: values.name,
    description: values.description,
    priceMinor: rupeesToPaise(values.price),
  };
  return input;
}

export function toCreateProductInput(values: CreateProductFormValues): CreateProductInput {
  const input: CreateProductInput = {
    ...toUpdateProductInput(values),
    totalQuantity: Number(values.initialStock),
  };
  return input;
}

export function toStockDelta({ direction, quantity }: AdjustStockFormValues): number {
  const amount = Number(quantity);
  const delta = direction === StockDirection.ADD ? amount : -amount;
  return delta;
}
