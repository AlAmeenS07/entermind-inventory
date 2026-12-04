/**
 * App errors
 *
 * AppError is the base for every error the API answers on purpose. The error middleware turns
 * any AppError into JSON, so a new error type only extends this class (no middleware change).
 * - ValidationError (400): the request itself is wrong.
 * - UnauthorizedError (401): not logged in, or the token or credentials are invalid.
 * - ForbiddenError (403): logged in, but the role is not allowed.
 * - NotFoundError (404) and ConflictError (409): the code says what was missing or clashed.
 */

import { ErrorCode } from '@/constants/error-code.constants';
import { HttpStatus } from '@/constants/http.constants';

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

export class ValidationError extends AppError {
  readonly statusCode = HttpStatus.BAD_REQUEST;

  constructor(message: string, details?: unknown) {
    super(ErrorCode.VALIDATION_FAILED, message, details);
  }
}

export class NotFoundError extends AppError {
  readonly statusCode = HttpStatus.NOT_FOUND;
}

export class UnauthorizedError extends AppError {
  readonly statusCode = HttpStatus.UNAUTHORIZED;

  constructor(code: ErrorCode = ErrorCode.UNAUTHENTICATED, message = 'Authentication required') {
    super(code, message);
  }
}

export class ForbiddenError extends AppError {
  readonly statusCode = HttpStatus.FORBIDDEN;

  constructor(message = 'You do not have permission to do this') {
    super(ErrorCode.FORBIDDEN, message);
  }
}

export class ConflictError extends AppError {
  readonly statusCode = HttpStatus.CONFLICT;
}
