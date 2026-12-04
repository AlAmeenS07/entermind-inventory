/**
 * Express types
 *
 * Adds our own fields to res.locals, so they are typed instead of any:
 * - requestId: set by request-id.middleware.ts for every request.
 * - user: set by authenticate.middleware.ts; missing on public routes.
 */

import type { Role } from '@/generated/prisma/client';

declare global {
  namespace Express {
    interface Locals {
      requestId: string;
      user?: { id: string; role: Role };
    }
  }
}
