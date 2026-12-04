/**
 * Reservation container
 *
 * Wires the reservation feature once: the transaction manager, repositories, service,
 * controller and the background expiry job.
 */

import { ReservationController } from '@/controllers/reservation.controller';
import { prisma } from '@/db/prisma.client';
import { PrismaTransactionManager } from '@/db/prisma-transaction.manager';
import type { IReservationController } from '@/interfaces/reservation/reservation.controller.interface';
import type { IReservationService } from '@/interfaces/reservation/reservation.service.interface';
import { ReservationExpiryJob } from '@/jobs/reservation-expiry.job';
import { ProductRepository } from '@/repositories/product.repository';
import { ReservationRepository } from '@/repositories/reservation.repository';
import { ReservationService } from '@/services/reservation.service';

const transactionManager = new PrismaTransactionManager(prisma);
const productRepository = new ProductRepository(prisma);
const reservationRepository = new ReservationRepository(prisma);

export const reservationService: IReservationService = new ReservationService(
  transactionManager,
  productRepository,
  reservationRepository,
);
export const reservationController: IReservationController = new ReservationController(
  reservationService,
);
export const reservationExpiryJob = new ReservationExpiryJob(reservationService);
