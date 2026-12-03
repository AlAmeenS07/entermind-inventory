import { createBrowserRouter, Navigate } from 'react-router';

import { GuestOnly } from '@/app/guards/guest-only.component';
import { RequireAuth } from '@/app/guards/require-auth.component';
import { RequireRole } from '@/app/guards/require-role.component';
import { NotFoundPage } from '@/app/not-found.page';
import { AdminLayout } from '@/components/layout/admin-layout.component';
import { AppLayout } from '@/components/layout/app-layout.component';
import { ROUTES } from '@/constants/routes.constants';
import { AdminLoginPage } from '@/features/auth/admin-login.page';
import { Role } from '@/features/auth/auth.types';
import { LoginPage } from '@/features/auth/login.page';
import { RegisterPage } from '@/features/auth/register.page';
import { CartPage } from '@/features/cart/cart.page';
import { HealthStatusPage } from '@/features/health/health-status.page';
import { AdminProductsPage } from '@/features/products/admin-products.page';
import { ProductsPage } from '@/features/products/products.page';
import { ProfilePage } from '@/features/profile/profile.page';
import { AdminReservationsPage } from '@/features/reservations/admin-reservations.page';
import { ReservationDetailPage } from '@/features/reservations/reservation-detail.page';
import { ReservationsPage } from '@/features/reservations/reservations.page';

export const appRouter = createBrowserRouter([
  { path: ROUTES.HEALTH, element: <HealthStatusPage /> },

  // Signed-out visitors only.
  {
    element: <GuestOnly />,
    children: [
      { path: ROUTES.LOGIN, element: <LoginPage /> },
      { path: ROUTES.REGISTER, element: <RegisterPage /> },
      { path: ROUTES.ADMIN_LOGIN, element: <AdminLoginPage /> },
    ],
  },

  // Customers.
  {
    element: <RequireAuth loginPath={ROUTES.LOGIN} />,
    children: [
      {
        element: <RequireRole role={Role.CUSTOMER} />,
        children: [
          {
            element: <AppLayout />,
            children: [
              { path: ROUTES.HOME, element: <ProductsPage /> },
              { path: ROUTES.CART, element: <CartPage /> },
              { path: ROUTES.RESERVATIONS, element: <ReservationsPage /> },
              { path: ROUTES.RESERVATION_DETAIL, element: <ReservationDetailPage /> },
              { path: ROUTES.PROFILE, element: <ProfilePage /> },
            ],
          },
        ],
      },
    ],
  },

  // Admins.
  {
    element: <RequireAuth loginPath={ROUTES.ADMIN_LOGIN} />,
    children: [
      {
        element: <RequireRole role={Role.ADMIN} />,
        children: [
          {
            element: <AdminLayout />,
            children: [
              // /admin has no page of its own: it opens the first section.
              { path: ROUTES.ADMIN, element: <Navigate to={ROUTES.ADMIN_PRODUCTS} replace /> },
              { path: ROUTES.ADMIN_PRODUCTS, element: <AdminProductsPage /> },
              { path: ROUTES.ADMIN_RESERVATIONS, element: <AdminReservationsPage /> },
            ],
          },
        ],
      },
    ],
  },

  // Any URL not matched above.
  { path: '*', element: <NotFoundPage /> },
]);
