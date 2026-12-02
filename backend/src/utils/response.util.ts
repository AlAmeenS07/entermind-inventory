import type { Response } from 'express';

import type { ErrorCode } from '@/constants/error-code.constants';
import { HttpStatus } from '@/constants/http.constants';

// The two response shapes every endpoint uses, so clients can rely on them.
export type ApiSuccessResponse<T> = {
  data: T;
};

export type ApiErrorResponse = {
  error: {
    code: ErrorCode;
    message: string;
    details?: unknown;
    // Only on 500 responses: lets a user report the problem and lets us find its log line.
    requestId?: string;
  };
};

export function sendSuccess<T>(
  res: Response,
  data: T,
  statusCode: HttpStatus = HttpStatus.OK,
): void {
  const body: ApiSuccessResponse<T> = { data };
  res.status(statusCode).json(body);
}

export function sendError(
  res: Response,
  statusCode: HttpStatus,
  error: ApiErrorResponse['error'],
): void {
  const body: ApiErrorResponse = { error };
  res.status(statusCode).json(body);
}
