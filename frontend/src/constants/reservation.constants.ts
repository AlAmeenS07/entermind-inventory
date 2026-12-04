/**
 * Reservation constants
 *
 * - The Idempotency-Key header name (must match the backend).
 * - The 10-minute hold, used only in copy: the real deadline always comes from the server (expiresAt).
 * - Server error codes the reservation screens explain in their own words.
 * - Page sizes for "My reservations" and the admin reservations table.
 */

export const IDEMPOTENCY_KEY_HEADER = 'Idempotency-Key';

export const RESERVATION_HOLD_MINUTES = 10;

export const ReservationErrorCode = {
  INSUFFICIENT_STOCK: 'INSUFFICIENT_STOCK',
  PRODUCT_UNAVAILABLE: 'PRODUCT_UNAVAILABLE',
  IDEMPOTENCY_KEY_REUSED: 'IDEMPOTENCY_KEY_REUSED',
} as const;

export const RESERVATIONS_PAGE_SIZE = 10;

export const ADMIN_RESERVATIONS_PAGE_SIZE = 10;
