/**
 * App providers
 *
 * Everything the app needs around it: the server-data cache (TanStack Query) and the router.
 */

import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router/dom';

import { appRouter } from '@/app/app.router';
import { queryClient } from '@/app/query-client.config';

export function AppProviders(): React.JSX.Element {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={appRouter} />
    </QueryClientProvider>
  );
}
