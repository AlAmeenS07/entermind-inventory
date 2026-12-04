/**
 * Request id middleware
 *
 * Gives every request an id. It is logged with errors and returned in the X-Request-Id header,
 * so a reported problem can be matched to its log line.
 */

import { randomUUID } from 'node:crypto';

import type { NextFunction, Request, Response } from 'express';

const REQUEST_ID_HEADER = 'X-Request-Id';

export function requestId(_req: Request, res: Response, next: NextFunction): void {
  res.locals.requestId = randomUUID();
  res.setHeader(REQUEST_ID_HEADER, res.locals.requestId);
  next();
}
