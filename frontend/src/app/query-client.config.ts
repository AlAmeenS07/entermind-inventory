/**
 * Query client
 *
 * One cache for all server data in the app, with the shared freshness and retry settings.
 */

import { QueryClient } from '@tanstack/react-query';

import { QUERY_RETRY_COUNT, QUERY_STALE_TIME_MS } from '@/constants/query.constants';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: QUERY_STALE_TIME_MS,
      retry: QUERY_RETRY_COUNT,
    },
  },
});
