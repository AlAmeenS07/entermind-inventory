// How long fetched data counts as fresh before TanStack Query refetches it in the background.
export const QUERY_STALE_TIME_MS = 30_000;

// One retry smooths over a brief network blip without hiding a real outage for long.
export const QUERY_RETRY_COUNT = 1;

// A search box waits this long after the last key press before it queries the API.
export const SEARCH_DEBOUNCE_MS = 300;
