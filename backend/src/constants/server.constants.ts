// Longest time to wait for open requests to finish before forcing the process to exit.
export const SHUTDOWN_TIMEOUT_MS = 10_000;

// Reservation and admin payloads are tiny; a low limit rejects oversized bodies early.
export const JSON_BODY_LIMIT = '100kb';
