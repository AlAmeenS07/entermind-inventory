import { Router } from 'express';

import { authenticate } from '@/di/auth.container';
import { reservationController } from '@/di/reservation.container';
import { Role } from '@/generated/prisma/client';
import { authorize } from '@/middlewares/authorize.middleware';
import { validate } from '@/middlewares/validate.middleware';
import {
  createReservationHeadersSchema,
  createReservationSchema,
} from '@/schemas/reservation.schema';

export const reservationRoutes = Router();

// Every customer reservation route: a valid access token (401) and the CUSTOMER role (403).
reservationRoutes.use(authenticate, authorize(Role.CUSTOMER));

reservationRoutes.post(
  '/',
  validate({ headers: createReservationHeadersSchema, body: createReservationSchema }),
  reservationController.create,
);
