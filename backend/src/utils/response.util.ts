/**
 * Response util
 *
 * The two response shapes every endpoint uses ({ data } and { error }), so clients can rely on them.
 * requestId appears only on 500 responses, so a user can report the problem and we can find its log line.
 */

import type { Response } from 'express';

import type { ErrorCode } from '@/constants/error-code.constants';
import { HttpStatus } from '@/constants/http.constants';

export type ApiSuccessResponse<T> = {
  data: T;
};

export type ApiErrorResponse = {
  error: {
    code: ErrorCode;
    message: string;
    details?: unknown;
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
