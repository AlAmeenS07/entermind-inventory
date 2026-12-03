import axios, { type InternalAxiosRequestConfig } from 'axios';

import { env } from '@/config/env.config';
import { API_TIMEOUT_MS, ClientErrorCode, NO_REFRESH_PATHS } from '@/constants/api.constants';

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

// How the client talks to the auth feature without importing it (dependency inversion):
// the auth feature plugs these in at startup with setAuthHandlers().
export type AuthHandlers = {
  getAccessToken: () => string | null;
  // Resolves to a new access token, or null when the session cannot be renewed.
  refreshSession: () => Promise<string | null>;
  onSessionExpired: () => void;
};

let authHandlers: AuthHandlers | null = null;

export function setAuthHandlers(handlers: AuthHandlers): void {
  authHandlers = handlers;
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
  // Sends the httpOnly refresh-token cookie to the API (it is a different origin in development).
  withCredentials: true,
});

// Requests already retried once after a refresh, so a second 401 is final (no endless loop).
const retriedRequests = new WeakSet<InternalAxiosRequestConfig>();

apiClient.interceptors.request.use((config) => {
  const accessToken = authHandlers?.getAccessToken();
  if (accessToken) {
    config.headers.set('Authorization', `Bearer ${accessToken}`);
  }
  return config;
});

// 401 on a normal call: the access token expired. Renew it once and repeat the call.
// Every other failure becomes an ApiError, so components handle a single error shape.
apiClient.interceptors.response.use(undefined, async (error: unknown) => {
  const config = axios.isAxiosError(error) ? error.config : undefined;
  const canRetry =
    axios.isAxiosError(error) &&
    error.response?.status === 401 &&
    config !== undefined &&
    !NO_REFRESH_PATHS.includes(config.url ?? '') &&
    !retriedRequests.has(config) &&
    authHandlers !== null;

  if (canRetry && authHandlers) {
    const accessToken = await authHandlers.refreshSession();
    if (accessToken) {
      retriedRequests.add(config);
      return apiClient(config);
    }
    authHandlers.onSessionExpired();
  }
  return Promise.reject(toApiError(error));
});

// Query-string values; undefined ones are left out of the URL by axios.
export type QueryParams = Record<string, string | number | undefined>;

// Each returns the payload inside the backend's { data } wrapper.
export async function apiGet<T>(path: string, params?: QueryParams): Promise<T> {
  const response = await apiClient.get<ApiSuccessBody<T>>(path, { params });
  return response.data.data;
}

// headers: extra request headers, e.g. the Idempotency-Key of a checkout.
export async function apiPost<T>(
  path: string,
  body?: unknown,
  headers?: Record<string, string>,
): Promise<T> {
  const response = await apiClient.post<ApiSuccessBody<T>>(path, body, { headers });
  return response.data.data;
}

export async function apiPatch<T>(path: string, body?: unknown): Promise<T> {
  const response = await apiClient.patch<ApiSuccessBody<T>>(path, body);
  return response.data.data;
}
