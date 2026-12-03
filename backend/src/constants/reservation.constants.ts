// How long a PENDING reservation holds stock before it expires.
export const RESERVATION_TTL_MINUTES = 10;

// Limits for one reservation request.
export const MAX_ITEMS_PER_RESERVATION = 20;
export const MAX_QUANTITY_PER_ITEM = 1000;

// Header carrying the client's idempotency key (Node lowercases header names).
export const IDEMPOTENCY_KEY_HEADER = 'idempotency-key';
