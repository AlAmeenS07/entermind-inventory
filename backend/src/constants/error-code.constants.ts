export const ErrorCode = {
  DATABASE_UNAVAILABLE: 'DATABASE_UNAVAILABLE',
} as const;

// Lets ErrorCode also be used as a type: only the codes listed above are accepted.
export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];
