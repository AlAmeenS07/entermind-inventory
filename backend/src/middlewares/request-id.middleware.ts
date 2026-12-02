import { randomUUID } from 'node:crypto';

import type { NextFunction, Request, Response } from 'express';

const REQUEST_ID_HEADER = 'X-Request-Id';

// Gives every request an id: logged with errors and returned to the client, so a reported
// problem can be matched to its log line.
export function requestId(_req: Request, res: Response, next: NextFunction): void {
  res.locals.requestId = randomUUID();
  res.setHeader(REQUEST_ID_HEADER, res.locals.requestId);
  next();
}
