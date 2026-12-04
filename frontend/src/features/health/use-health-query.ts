/**
 * useHealthQuery
 *
 * Fetches the API health status, with its query keys.
 */

import { type UseQueryResult, useQuery } from '@tanstack/react-query';

import type { ApiError } from '@/lib/api-client';

import { type HealthStatus, healthApi } from './health.api';

export const healthKeys = {
  all: ['health'] as const,
  status: () => [...healthKeys.all, 'status'] as const,
};

export function useHealthQuery(): UseQueryResult<HealthStatus, ApiError> {
  return useQuery<HealthStatus, ApiError>({
    queryKey: healthKeys.status(),
    queryFn: healthApi.getStatus,
  });
}
