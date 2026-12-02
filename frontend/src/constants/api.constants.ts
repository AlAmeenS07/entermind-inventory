// Give up on a request after this long so the UI can show an error instead of hanging.
export const API_TIMEOUT_MS = 10_000;

export const API_PATHS = {
  HEALTH: '/api/health',
} as const;

// Error codes created in the browser, for failures where the server sent no error body.
export const ClientErrorCode = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  UNEXPECTED_RESPONSE: 'UNEXPECTED_RESPONSE',
  UNKNOWN: 'UNKNOWN',
} as const;
