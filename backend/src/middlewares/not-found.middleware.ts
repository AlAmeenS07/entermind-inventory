/**
 * Not-found middleware
 *
 * Registered after all routes: reached only when no route matched the URL.
 */

import type { Request } from 'express';

import { ErrorCode } from '@/constants/error-code.constants';
import { NotFoundError } from '@/errors/app.error';

export function notFound(req: Request): never {
  throw new NotFoundError(ErrorCode.ROUTE_NOT_FOUND, `Route ${req.method} ${req.path} not found`);
}
