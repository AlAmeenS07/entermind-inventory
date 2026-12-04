/**
 * Authorize middleware
 *
 * Runs after authenticate: authorize(Role.ADMIN) lets only admins through, others get 403.
 */

import type { NextFunction, Request, RequestHandler, Response } from 'express';

import { ForbiddenError, UnauthorizedError } from '@/errors/app.error';
import type { Role } from '@/generated/prisma/client';

export function authorize(...allowedRoles: Role[]): RequestHandler {
  return (_req: Request, res: Response, next: NextFunction): void => {
    const { user } = res.locals;
    if (!user) {
      throw new UnauthorizedError();
    }
    if (!allowedRoles.includes(user.role)) {
      throw new ForbiddenError();
    }
    next();
  };
}
