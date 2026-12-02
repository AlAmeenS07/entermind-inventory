import axios from 'axios';

import { env } from '@/config/env.config';
import { API_TIMEOUT_MS, ClientErrorCode } from '@/constants/api.constants';

// Mirrors the backend's response shapes (backend/src/utils/response.util.ts): update both together.
type ApiSuccessBody<T> = { data: T };
type ApiErrorBody = { error: { code: string; message: string; details?: unknown } };

// The one error type the UI handles, whatever went wrong.
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function isApiErrorBody(body: unknown): body is ApiErrorBody {
  if (typeof body !== 'object' || body === null || !('error' in body)) {
    return false;
  }
  const { error } = body;
  return typeof error === 'object' && error !== null && 'code' in error && 'message' in error;
}

function toApiError(error: unknown): ApiError {
  if (!axios.isAxiosError(error)) {
    return new ApiError(0, ClientErrorCode.UNKNOWN, 'Something unexpected went wrong.');
  }
  if (!error.response) {
    // No response at all: server down, wrong address, CORS block or timeout.
    return new ApiError(0, ClientErrorCode.NETWORK_ERROR, 'Cannot reach the server. Try again.');
  }
  const { status, data } = error.response;
  if (isApiErrorBody(data)) {
    return new ApiError(status, data.error.code, data.error.message, data.error.details);
  }
  return new ApiError(
    status,
    ClientErrorCode.UNEXPECTED_RESPONSE,
    'The server sent an unexpected reply.',
  );
}

const apiClient = axios.create({
  baseURL: env.VITE_API_BASE_URL,
  timeout: API_TIMEOUT_MS,
});

// Every failed request becomes an ApiError, so components handle a single error shape.
apiClient.interceptors.response.use(undefined, (error: unknown) =>
  Promise.reject(toApiError(error)),
);

// Returns the payload inside the backend's { data } wrapper.
export async function apiGet<T>(path: string): Promise<T> {
  const response = await apiClient.get<ApiSuccessBody<T>>(path);
  return response.data.data;
}
