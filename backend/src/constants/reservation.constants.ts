/**
 * Reservation constants
 *
 * - How long a PENDING reservation holds stock (10 minutes).
 * - Limits for one reservation request.
 * - The idempotency key header name (Node lowercases header names).
 * - The expiry job: how often it runs and how many reservations it expires per run.
 * - The longest possible email, for the admin's customer search.
 */

export const RESERVATION_TTL_MINUTES = 10;

export const MAX_ITEMS_PER_RESERVATION = 20;
export const MAX_QUANTITY_PER_ITEM = 1000;

export const IDEMPOTENCY_KEY_HEADER = 'idempotency-key';

export const EXPIRY_SWEEP_INTERVAL_MS = 30_000;
export const EXPIRY_SWEEP_BATCH_SIZE = 100;

export const CUSTOMER_SEARCH_MAX_LENGTH = 254;
