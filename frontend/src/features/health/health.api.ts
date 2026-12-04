/**
 * Health API
 *
 * GET /health: whether the API and its database are up.
 */

import { API_PATHS } from '@/constants/api.constants';
import { apiGet } from '@/lib/api-client';

export type HealthStatus = {
  status: 'ok';
  database: 'up';
};

export const healthApi = {
  getStatus(): Promise<HealthStatus> {
    return apiGet<HealthStatus>(API_PATHS.HEALTH);
  },
};
