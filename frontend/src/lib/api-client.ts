/**
 * API client
 *
 * The one place that talks to the backend (axios).
 * - Response shapes mirror backend/src/utils/response.util.ts: update both together.
 * - Every failure becomes an ApiError, so the UI handles a single error shape (no response at all
 *   means server down, wrong address, CORS block or timeout).
 * - It sends the httpOnly refresh cookie (withCredentials) and adds the access token to each request.
 * - On a 401 it renews the token once and repeats the call; a second 401 is final, so there is no
 *   endless loop. Auth paths in NO_REFRESH_PATHS are never retried.
 * - It never imports the auth feature: auth plugs in its handlers with setAuthHandlers()
 *   (dependency inversion).
 * - apiGet / apiPost / apiPatch return the payload inside the backend's { data } wrapper;
 *   undefined query values are left out of the URL.
 */

import axios, { type InternalAxiosRequestConfig } from 'axios';

import { env } from '@/config/env.config';
import { API_TIMEOUT_MS, ClientErrorCode, NO_REFRESH_PATHS } from '@/constants/api.constants';

type ApiSuccessBody<T> = { data: T };
type ApiErrorBody = { error: { code: string; message: string; details?: unknown } };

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

export type AuthHandlers = {
  getAccessToken: () => string | null;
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
  withCredentials: true,
});

const retriedRequests = new WeakSet<InternalAxiosRequestConfig>();

apiClient.interceptors.request.use((config) => {
  const accessToken = authHandlers?.getAccessToken();
  if (accessToken) {
    config.headers.set('Authorization', `Bearer ${accessToken}`);
  }
  return config;
});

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

export type QueryParams = Record<string, string | number | undefined>;

export async function apiGet<T>(path: string, params?: QueryParams): Promise<T> {
  const response = await apiClient.get<ApiSuccessBody<T>>(path, { params });
  return response.data.data;
}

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
