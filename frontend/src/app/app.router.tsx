import { createBrowserRouter } from 'react-router';

import { NotFoundPage } from '@/app/not-found.page';
import { ROUTES } from '@/constants/routes.constants';
import { HealthStatusPage } from '@/features/health/health-status.page';

export const appRouter = createBrowserRouter([
  { path: ROUTES.HOME, element: <HealthStatusPage /> },
  // Any URL not matched above.
  { path: '*', element: <NotFoundPage /> },
]);
