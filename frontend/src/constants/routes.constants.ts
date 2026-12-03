import { Role } from '@/features/auth/auth.types';

// Every URL of the app, defined once so links and the router never disagree.
export const ROUTES = {
  HOME: '/',
  CART: '/cart',
  RESERVATIONS: '/reservations',
  RESERVATION_DETAIL: '/reservations/:id',
  PROFILE: '/profile',
  LOGIN: '/login',
  REGISTER: '/register',
  ADMIN: '/admin',
  ADMIN_PRODUCTS: '/admin/products',
  ADMIN_RESERVATIONS: '/admin/reservations',
  ADMIN_LOGIN: '/admin/login',
  HEALTH: '/health',
} as const;

// Where each role lands after signing in, or when it opens a page meant for the other role.
export const ROLE_HOME: Record<Role, string> = {
  [Role.CUSTOMER]: ROUTES.HOME,
  [Role.ADMIN]: ROUTES.ADMIN_PRODUCTS,
};

// /reservations/:id with a real id, for links and navigation.
export function reservationPath(id: string): string {
  const path = ROUTES.RESERVATION_DETAIL.replace(':id', id);
  return path;
}
