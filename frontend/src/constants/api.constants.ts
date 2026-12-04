/**
 * API constants
 *
 * - Requests give up after a timeout, so the UI shows an error instead of hanging.
 * - Every API path, under /api/v1 (must match API_V1_PREFIX in the backend).
 * - NO_REFRESH_PATHS: a 401 from these is a real answer (wrong password, no session), never a
 *   reason to refresh and retry.
 * - Client error codes for failures where the server sent no error body.
 * - 404 never changes on a retry, so queries do not retry it.
 */

export const API_TIMEOUT_MS = 10_000;

const API_V1 = '/api/v1';

export const API_PATHS = {
  HEALTH: `${API_V1}/health`,
  AUTH_LOGIN: `${API_V1}/auth/login`,
  AUTH_ADMIN_LOGIN: `${API_V1}/auth/admin/login`,
  AUTH_REGISTER: `${API_V1}/auth/register`,
  AUTH_REFRESH: `${API_V1}/auth/refresh`,
  AUTH_LOGOUT: `${API_V1}/auth/logout`,
  AUTH_ME: `${API_V1}/auth/me`,
  PRODUCTS: `${API_V1}/products`,
  ADMIN_PRODUCTS: `${API_V1}/admin/products`,
  RESERVATIONS: `${API_V1}/reservations`,
  ADMIN_RESERVATIONS: `${API_V1}/admin/reservations`,
} as const;

export const NO_REFRESH_PATHS: readonly string[] = [
  API_PATHS.AUTH_LOGIN,
  API_PATHS.AUTH_ADMIN_LOGIN,
  API_PATHS.AUTH_REGISTER,
  API_PATHS.AUTH_REFRESH,
  API_PATHS.AUTH_LOGOUT,
];

export const ClientErrorCode = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  UNEXPECTED_RESPONSE: 'UNEXPECTED_RESPONSE',
  UNKNOWN: 'UNKNOWN',
} as const;

export const HTTP_NOT_FOUND = 404;
