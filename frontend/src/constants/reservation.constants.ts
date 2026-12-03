// Must match IDEMPOTENCY_KEY_HEADER in backend/src/constants/reservation.constants.ts.
export const IDEMPOTENCY_KEY_HEADER = 'Idempotency-Key';

// How long a reservation holds stock. Must match RESERVATION_TTL_MINUTES in the backend; the
// real deadline always comes from the server (expiresAt), this is only for copy.
export const RESERVATION_HOLD_MINUTES = 10;

// Server error codes the reservation screens explain in their own words
// (backend/src/constants/error-code.constants.ts).
export const ReservationErrorCode = {
  INSUFFICIENT_STOCK: 'INSUFFICIENT_STOCK',
  PRODUCT_UNAVAILABLE: 'PRODUCT_UNAVAILABLE',
  IDEMPOTENCY_KEY_REUSED: 'IDEMPOTENCY_KEY_REUSED',
} as const;

// Reservations per page in "My reservations".
export const RESERVATIONS_PAGE_SIZE = 10;

// Rows per page in the admin reservations table.
export const ADMIN_RESERVATIONS_PAGE_SIZE = 10;
