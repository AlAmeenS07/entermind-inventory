/**
 * Health container
 *
 * Wires the health feature once. Exported as interfaces, so other files never depend on
 * the concrete classes.
 */

import { HealthController } from '@/controllers/health.controller';
import { prisma } from '@/db/prisma.client';
import type { IHealthController } from '@/interfaces/health/health.controller.interface';
import type { IHealthService } from '@/interfaces/health/health.service.interface';
import { HealthRepository } from '@/repositories/health.repository';
import { HealthService } from '@/services/health.service';

const healthRepository = new HealthRepository(prisma);

export const healthService: IHealthService = new HealthService(healthRepository);

export const healthController: IHealthController = new HealthController(healthService);
