import { z } from 'zod';

import {
  IDEMPOTENCY_KEY_HEADER,
  MAX_ITEMS_PER_RESERVATION,
  MAX_QUANTITY_PER_ITEM,
} from '@/constants/reservation.constants';

// POST /reservations body: { items: [{ productId, quantity }] }
export const createReservationSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.uuid(),
        quantity: z.number().int().min(1).max(MAX_QUANTITY_PER_ITEM),
      }),
    )
    .min(1)
    .max(MAX_ITEMS_PER_RESERVATION)
    .refine(
      (items) => new Set(items.map((item) => item.productId)).size === items.length,
      'Each product can appear only once',
    ),
});
export type CreateReservationRequest = z.infer<typeof createReservationSchema>;

// The same key on every retry of one checkout, so a retry never reserves twice.
export const createReservationHeadersSchema = z.object({
  [IDEMPOTENCY_KEY_HEADER]: z.uuid({ error: 'Idempotency-Key header must be a UUID' }),
});
export type CreateReservationHeaders = z.infer<typeof createReservationHeadersSchema>;
