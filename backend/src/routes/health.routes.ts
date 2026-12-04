/**
 * Health routes
 *
 * GET /health: reports whether the API and its database are up.
 */

import { Router } from 'express';

import { healthController } from '@/di/health.container';

export const healthRoutes = Router();

healthRoutes.get('/', healthController.check);
