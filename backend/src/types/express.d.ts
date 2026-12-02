import type { Role } from '@/generated/prisma/client';

// Adds our own fields to Express's `res.locals`, so they are typed instead of `any`.
declare global {
  namespace Express {
    interface Locals {
      // Set by request-id.middleware.ts for every request.
      requestId: string;
      // Set by authenticate.middleware.ts; missing on public routes.
      user?: { id: string; role: Role };
    }
  }
}
