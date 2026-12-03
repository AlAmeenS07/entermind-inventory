// How long a PENDING reservation holds stock before it expires.
export const RESERVATION_TTL_MINUTES = 10;

// Limits for one reservation request.
export const MAX_ITEMS_PER_RESERVATION = 20;
export const MAX_QUANTITY_PER_ITEM = 1000;

// Header carrying the client's idempotency key (Node lowercases header names).
export const IDEMPOTENCY_KEY_HEADER = 'idempotency-key';

// The expiry job: how often it looks for overdue reservations, and how many it expires per run.
export const EXPIRY_SWEEP_INTERVAL_MS = 30_000;
export const EXPIRY_SWEEP_BATCH_SIZE = 100;

// The admin list searches customers by email; no email is longer than this.
export const CUSTOMER_SEARCH_MAX_LENGTH = 254;
