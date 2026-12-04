/**
 * Query constants
 *
 * - Fetched data counts as fresh for 30 seconds before it is refetched in the background.
 * - One retry smooths over a brief network blip without hiding a real outage for long.
 * - A search box waits 300 ms after the last key press before it queries the API.
 */

export const QUERY_STALE_TIME_MS = 30_000;

export const QUERY_RETRY_COUNT = 1;

export const SEARCH_DEBOUNCE_MS = 300;
