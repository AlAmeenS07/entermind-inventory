export const ErrorCode = {
  VALIDATION_FAILED: 'VALIDATION_FAILED',
  ROUTE_NOT_FOUND: 'ROUTE_NOT_FOUND',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  DATABASE_UNAVAILABLE: 'DATABASE_UNAVAILABLE',
} as const;

// Lets ErrorCode also be used as a type: only the codes listed above are accepted.
export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];
