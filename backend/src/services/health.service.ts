import { healthRepository } from '@/repositories/health.repository';

export const healthService = {
  // Throws when the database does not answer, so callers can fail fast or report it.
  async checkDatabase(): Promise<void> {
    await healthRepository.ping();
  },
};
