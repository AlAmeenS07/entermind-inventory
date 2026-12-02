// How long fetched data counts as fresh before TanStack Query refetches it in the background.
export const QUERY_STALE_TIME_MS = 30_000;

// One retry smooths over a brief network blip without hiding a real outage for long.
export const QUERY_RETRY_COUNT = 1;
