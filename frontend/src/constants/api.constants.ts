// Give up on a request after this long so the UI can show an error instead of hanging.
export const API_TIMEOUT_MS = 10_000;

// Must match API_V1_PREFIX in backend/src/constants/server.constants.ts.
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

// A 401 from these is a real answer (wrong password, no session), never a reason to refresh and retry.
export const NO_REFRESH_PATHS: readonly string[] = [
  API_PATHS.AUTH_LOGIN,
  API_PATHS.AUTH_ADMIN_LOGIN,
  API_PATHS.AUTH_REGISTER,
  API_PATHS.AUTH_REFRESH,
  API_PATHS.AUTH_LOGOUT,
];

// Error codes created in the browser, for failures where the server sent no error body.
export const ClientErrorCode = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  UNEXPECTED_RESPONSE: 'UNEXPECTED_RESPONSE',
  UNKNOWN: 'UNKNOWN',
} as const;

// "Not found" never changes on a retry, so queries do not retry it.
export const HTTP_NOT_FOUND = 404;
