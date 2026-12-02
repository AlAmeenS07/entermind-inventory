import type { IHealthRepository } from '@/interfaces/health/health.repository.interface';
import type { IHealthService } from '@/interfaces/health/health.service.interface';
import { logger } from '@/utils/logger.util';

export class HealthService implements IHealthService {
  constructor(private readonly healthRepository: IHealthRepository) {}

  async checkDatabase(): Promise<void> {
    await this.healthRepository.ping();
  }

  async isDatabaseUp(): Promise<boolean> {
    try {
      await this.healthRepository.ping();
      return true;
    } catch (error) {
      logger.warn({ err: error }, 'Health check: database unreachable');
      return false;
    }
  }
}
