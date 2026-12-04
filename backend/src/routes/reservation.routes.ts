/**
 * Reservation routes
 *
 * - Customer routes: a valid token (401) and the CUSTOMER role (403).
 * - complete and cancel are actions, not field edits: each moves the reservation out of
 *   PENDING and changes stock.
 * - Admin routes: a valid token (401) and the ADMIN role (403).
 */

import { Router } from 'express';

import { authenticate } from '@/di/auth.container';
import { reservationController } from '@/di/reservation.container';
import { Role } from '@/generated/prisma/client';
import { authorize } from '@/middlewares/authorize.middleware';
import { validate } from '@/middlewares/validate.middleware';
import {
  adminListReservationsQuerySchema,
  createReservationHeadersSchema,
  createReservationSchema,
  listReservationsQuerySchema,
  reservationIdParamsSchema,
} from '@/schemas/reservation.schema';

export const reservationRoutes = Router();

reservationRoutes.use(authenticate, authorize(Role.CUSTOMER));

reservationRoutes.post(
  '/',
  validate({ headers: createReservationHeadersSchema, body: createReservationSchema }),
  reservationController.create,
);
reservationRoutes.get(
  '/',
  validate({ query: listReservationsQuerySchema }),
  reservationController.list,
);
reservationRoutes.get(
  '/:id',
  validate({ params: reservationIdParamsSchema }),
  reservationController.getById,
);
reservationRoutes.post(
  '/:id/complete',
  validate({ params: reservationIdParamsSchema }),
  reservationController.complete,
);
reservationRoutes.post(
  '/:id/cancel',
  validate({ params: reservationIdParamsSchema }),
  reservationController.cancel,
);

export const adminReservationRoutes = Router();

adminReservationRoutes.use(authenticate, authorize(Role.ADMIN));

adminReservationRoutes.get(
  '/',
  validate({ query: adminListReservationsQuerySchema }),
  reservationController.listForAdmin,
);
adminReservationRoutes.post(
  '/:id/cancel',
  validate({ params: reservationIdParamsSchema }),
  reservationController.cancelByAdmin,
);
