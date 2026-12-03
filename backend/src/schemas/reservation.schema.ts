import { z } from 'zod';

import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from '@/constants/pagination.constants';
import {
  CUSTOMER_SEARCH_MAX_LENGTH,
  IDEMPOTENCY_KEY_HEADER,
  MAX_ITEMS_PER_RESERVATION,
  MAX_QUANTITY_PER_ITEM,
} from '@/constants/reservation.constants';
import { ReservationStatus } from '@/generated/prisma/client';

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

export const reservationIdParamsSchema = z.object({ id: z.uuid() });
export type ReservationIdParams = z.infer<typeof reservationIdParamsSchema>;

// GET /reservations?status=PENDING&page=1&limit=20. No status means every status.
export const listReservationsQuerySchema = z.object({
  status: z.enum(ReservationStatus).optional(),
  page: z.coerce.number().int().min(1).default(DEFAULT_PAGE),
  limit: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
});
export type ListReservationsQuery = z.infer<typeof listReservationsQuerySchema>;

// GET /admin/reservations?status=PENDING&search=asha&page=1&limit=20. search matches part of the
// customer's email; an empty or blank search means "no search".
export const adminListReservationsQuerySchema = listReservationsQuerySchema.extend({
  search: z
    .string()
    .trim()
    .max(CUSTOMER_SEARCH_MAX_LENGTH)
    .optional()
    .transform((search) => search || undefined),
});
export type AdminListReservationsQuery = z.infer<typeof adminListReservationsQuerySchema>;
