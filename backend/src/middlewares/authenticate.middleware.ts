import type { NextFunction, Request, RequestHandler, Response } from 'express';

import { UnauthorizedError } from '@/errors/app.error';
import type { ITokenService } from '@/interfaces/auth/token.service.interface';

const BEARER_PREFIX = 'Bearer ';

// Built once in di/auth.container.ts with the token service it depends on (an interface, not a class).
// Valid "Authorization: Bearer <access token>": res.locals.user is set. Otherwise: 401.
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
