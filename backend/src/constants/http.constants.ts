export const HttpStatus = {
  OK: 200,
  SERVICE_UNAVAILABLE: 503,
} as const;

// Lets HttpStatus also be used as a type: only the codes listed above are accepted.
export type HttpStatus = (typeof HttpStatus)[keyof typeof HttpStatus];
