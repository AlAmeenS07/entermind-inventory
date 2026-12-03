import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { z } from 'zod';

import { ValidationError } from '@/errors/app.error';

type RequestPart = 'headers' | 'params' | 'query' | 'body';

type RequestSchemas = Partial<Record<RequestPart, z.ZodType>>;

// One entry per problem, so the frontend can show each message next to its form field.
export type ValidationIssue = {
  location: RequestPart;
  path: string;
  message: string;
};

const REQUEST_PARTS: RequestPart[] = ['headers', 'params', 'query', 'body'];

// Checks the request against the route's Zod schemas before the controller runs.
// Valid: the parsed values (converted types, unknown fields removed) replace the originals.
// Invalid: every problem from every part is reported at once as a 400 VALIDATION_FAILED.
export function validate(schemas: RequestSchemas): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const issues: ValidationIssue[] = [];

    for (const part of REQUEST_PARTS) {
      const schema = schemas[part];
      if (!schema) {
        continue;
      }

      const result = schema.safeParse(req[part]);
      if (!result.success) {
        for (const issue of result.error.issues) {
          issues.push({
            location: part,
            path: issue.path.map(String).join('.'),
            message: issue.message,
          });
        }
        continue;
      }

      // Headers are merged, not replaced: the schema lists only the headers this route needs,
      // and every other header (Authorization, Content-Type…) must stay.
      const value =
        part === 'headers' ? { ...req.headers, ...(result.data as object) } : result.data;
      // Express 5 makes req.query a read-only getter, so a plain assignment would fail.
      Object.defineProperty(req, part, { value, writable: true, enumerable: true });
    }

    if (issues.length > 0) {
      throw new ValidationError('Request validation failed', issues);
    }
    next();
  };
}
