// Adds our own fields to Express's `res.locals`, so they are typed instead of `any`.
declare global {
  namespace Express {
    interface Locals {
      // Set by request-id.middleware.ts for every request.
      requestId: string;
    }
  }
}

export {};
