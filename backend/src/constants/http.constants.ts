export const HttpStatus = {
  OK: 200,
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

// Lets HttpStatus also be used as a type: only the codes listed above are accepted.
export type HttpStatus = (typeof HttpStatus)[keyof typeof HttpStatus];
