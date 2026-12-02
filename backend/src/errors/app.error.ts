import { ErrorCode } from '@/constants/error-code.constants';
import { HttpStatus } from '@/constants/http.constants';

// Base for every error the API answers on purpose. The error middleware turns any AppError into
// a JSON response, so new error types only extend this class (no change to the middleware).
export abstract class AppError extends Error {
  abstract readonly statusCode: HttpStatus;

  constructor(
    readonly code: ErrorCode,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

// 400: the request itself is wrong (bad body, query, params or header).
export class ValidationError extends AppError {
  readonly statusCode = HttpStatus.BAD_REQUEST;

  constructor(message: string, details?: unknown) {
    super(ErrorCode.VALIDATION_FAILED, message, details);
  }
}

// 404: the code says what was missing (e.g. ROUTE_NOT_FOUND, later RESERVATION_NOT_FOUND).
export class NotFoundError extends AppError {
  readonly statusCode = HttpStatus.NOT_FOUND;
}

// 401: not logged in, or the token/credentials are invalid or expired.
export class UnauthorizedError extends AppError {
  readonly statusCode = HttpStatus.UNAUTHORIZED;

  constructor(code: ErrorCode = ErrorCode.UNAUTHENTICATED, message = 'Authentication required') {
    super(code, message);
  }
}

// 403: logged in, but the role is not allowed to do this.
export class ForbiddenError extends AppError {
  readonly statusCode = HttpStatus.FORBIDDEN;

  constructor(message = 'You do not have permission to do this') {
    super(ErrorCode.FORBIDDEN, message);
  }
}

// 409: the request is valid but clashes with the current state (e.g. EMAIL_TAKEN, later OUT_OF_STOCK).
export class ConflictError extends AppError {
  readonly statusCode = HttpStatus.CONFLICT;
}
