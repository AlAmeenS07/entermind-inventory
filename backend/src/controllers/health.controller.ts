import type { Request, Response } from 'express';

import { ErrorCode } from '@/constants/error-code.constants';
import { HttpStatus } from '@/constants/http.constants';
import type { IHealthController } from '@/interfaces/health/health.controller.interface';
import type { IHealthService } from '@/interfaces/health/health.service.interface';
import { sendError, sendSuccess } from '@/utils/response.util';

export class HealthController implements IHealthController {
  constructor(private readonly healthService: IHealthService) {}

  // Arrow property, not a method: Express calls it as a plain function, and this keeps `this` bound.
  check = async (_req: Request, res: Response): Promise<void> => {
    const isDatabaseUp = await this.healthService.isDatabaseUp();

    if (!isDatabaseUp) {
      // 503 tells load balancers to stop sending traffic to this instance for now.
      sendError(res, HttpStatus.SERVICE_UNAVAILABLE, {
        code: ErrorCode.DATABASE_UNAVAILABLE,
        message: 'Database is not reachable',
      });
      return;
    }

    sendSuccess(res, { status: 'ok', database: 'up' });
  };
}
