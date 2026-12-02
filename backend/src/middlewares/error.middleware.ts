import type { NextFunction, Request, Response } from 'express';

import { ErrorCode } from '@/constants/error-code.constants';
import { HttpStatus } from '@/constants/http.constants';
import { AppError, ValidationError } from '@/errors/app.error';
import { logger } from '@/utils/logger.util';
import { sendError } from '@/utils/response.util';

// express.json() reports a bad body with these `type` values (from the body-parser package).
const BODY_PARSER_MESSAGES: Record<string, string> = {
  'entity.parse.failed': 'Request body is not valid JSON',
  'entity.too.large': 'Request body is too large',
};

function toBodyParserError(error: unknown): ValidationError | undefined {
  if (typeof error !== 'object' || error === null || !('type' in error)) {
    return undefined;
  }
  const message = typeof error.type === 'string' ? BODY_PARSER_MESSAGES[error.type] : undefined;
  return message ? new ValidationError(message) : undefined;
}

// The only place that turns errors into responses. Express recognises it by its 4 parameters.
export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  next: NextFunction,
): void {
  // The response already started streaming: let Express close the connection.
  if (res.headersSent) {
    next(error);
    return;
  }

  const appError = error instanceof AppError ? error : toBodyParserError(error);
  if (appError) {
    sendError(res, appError.statusCode, {
      code: appError.code,
      message: appError.message,
      ...(appError.details !== undefined && { details: appError.details }),
    });
    return;
  }

  // Anything else is a bug: full details go to the log, never to the client.
  const { requestId } = res.locals;
  logger.error({ err: error, requestId }, 'Unhandled error');
  sendError(res, HttpStatus.INTERNAL_SERVER_ERROR, {
    code: ErrorCode.INTERNAL_ERROR,
    message: 'Something went wrong',
    requestId,
  });
}
