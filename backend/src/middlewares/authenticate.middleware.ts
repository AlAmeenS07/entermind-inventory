/**
 * Authenticate middleware
 *
 * Built once in di/auth.container.ts with the token service (an interface, not a class).
 * A valid "Authorization: Bearer <access token>" sets res.locals.user; anything else is a 401.
 */

import type { NextFunction, Request, RequestHandler, Response } from 'express';

import { UnauthorizedError } from '@/errors/app.error';
import type { ITokenService } from '@/interfaces/auth/token.service.interface';

const BEARER_PREFIX = 'Bearer ';

export function createAuthenticate(tokenService: ITokenService): RequestHandler {
  return (req: Request, res: Response, next: NextFunction): void => {
    const header = req.headers.authorization;
    const token = header?.startsWith(BEARER_PREFIX)
      ? header.slice(BEARER_PREFIX.length)
      : undefined;
    const payload = token ? tokenService.verifyAccessToken(token) : null;
    if (!payload) {
      throw new UnauthorizedError();
    }

    res.locals.user = { id: payload.userId, role: payload.role };
    next();
  };
}
