import {
  EXPIRY_SWEEP_BATCH_SIZE,
  EXPIRY_SWEEP_INTERVAL_MS,
} from '@/constants/reservation.constants';
import type { IReservationService } from '@/interfaces/reservation/reservation.service.interface';
import { logger } from '@/utils/logger.util';

// Gives stock back from reservations whose 10 minutes are up. Only the timing lives here; the
// work is ReservationService.expireOverdue. Customers never wait for this job: completing after
// the deadline is refused anyway, and the API already shows overdue reservations as EXPIRED.
export class ReservationExpiryJob {
  private timer: NodeJS.Timeout | undefined;
  private currentRun: Promise<void> | undefined;
  private stopped = true;

  constructor(private readonly reservationService: IReservationService) {}

  start(): void {
    this.stopped = false;
    // First run right away: catches up on everything that expired while the server was down.
    this.schedule(0);
  }

  // Waits for a run in progress, so the database is not disconnected under it.
  async stop(): Promise<void> {
    this.stopped = true;
    clearTimeout(this.timer);
    await this.currentRun;
  }

  // setTimeout after each run (not setInterval): a slow run never overlaps the next one.
  private schedule(delayMs: number): void {
    this.timer = setTimeout(() => {
      this.currentRun = this.run();
    }, delayMs);
  }

  private async run(): Promise<void> {
    let nextDelayMs = EXPIRY_SWEEP_INTERVAL_MS;
    try {
      const expired = await this.reservationService.expireOverdue();
      if (expired > 0) {
        logger.info({ expired }, 'Expired overdue reservations');
      }
      // A full batch means more may be waiting: run again straight away.
      if (expired === EXPIRY_SWEEP_BATCH_SIZE) {
        nextDelayMs = 0;
      }
    } catch (error) {
      // One failed run (e.g. the database briefly down) must not stop the job: the next run retries.
      logger.error({ err: error }, 'Reservation expiry run failed');
    }
    if (!this.stopped) {
      this.schedule(nextDelayMs);
    }
  }
}
