/**
 * Reservation expiry job
 *
 * Gives stock back from reservations whose 10 minutes are up. Only the timing lives here; the
 * work is ReservationService.expireOverdue.
 * - The first run starts right away, catching up on anything that expired while the server was down.
 * - It uses setTimeout after each run (not setInterval), so a slow run never overlaps the next one.
 * - A full batch means more may be waiting, so it runs again straight away.
 * - A failed run (for example the database briefly down) is logged; the next run retries.
 * - stop() waits for a run in progress, so the database is not disconnected under it.
 * Customers never wait for this job: completing after the deadline is refused anyway, and the
 * API already shows overdue reservations as EXPIRED.
 */

import {
  EXPIRY_SWEEP_BATCH_SIZE,
  EXPIRY_SWEEP_INTERVAL_MS,
} from '@/constants/reservation.constants';
import type { IReservationService } from '@/interfaces/reservation/reservation.service.interface';
import { logger } from '@/utils/logger.util';

export class ReservationExpiryJob {
  private timer: NodeJS.Timeout | undefined;
  private currentRun: Promise<void> | undefined;
  private stopped = true;

  constructor(private readonly reservationService: IReservationService) {}

  start(): void {
    this.stopped = false;
    this.schedule(0);
  }

  async stop(): Promise<void> {
    this.stopped = true;
    clearTimeout(this.timer);
    await this.currentRun;
  }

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
      if (expired === EXPIRY_SWEEP_BATCH_SIZE) {
        nextDelayMs = 0;
      }
    } catch (error) {
      logger.error({ err: error }, 'Reservation expiry run failed');
    }
    if (!this.stopped) {
      this.schedule(nextDelayMs);
    }
  }
}
