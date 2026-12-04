/**
 * App
 *
 * Builds the Express app without starting it, so tests can use it without opening a port.
 * Order matters: the request id comes first, so every response (errors too) carries one.
 * CORS allows credentials, so the browser can send the refresh-token cookie.
 * The 404 handler and the error handler come last, so every failure becomes the standard JSON error.
 */

import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';

import { env } from '@/config/env.config';
import { API_V1_PREFIX } from '@/constants/server.constants';
import { errorHandler } from '@/middlewares/error.middleware';
import { notFound } from '@/middlewares/not-found.middleware';
import { requestId } from '@/middlewares/request-id.middleware';
import { authRoutes } from '@/routes/auth.routes';
import { healthRoutes } from '@/routes/health.routes';
import { adminProductRoutes, productRoutes } from '@/routes/product.routes';
import { adminReservationRoutes, reservationRoutes } from '@/routes/reservation.routes';

export function createApp(): Express {
  const app = express();

  app.use(requestId);
  app.use(helmet());
  app.use(cors({ origin: env.WEB_ORIGIN, credentials: true }));
  app.use(express.json());
  app.use(cookieParser());

  app.use(`${API_V1_PREFIX}/health`, healthRoutes);
  app.use(`${API_V1_PREFIX}/auth`, authRoutes);
  app.use(`${API_V1_PREFIX}/products`, productRoutes);
  app.use(`${API_V1_PREFIX}/admin/products`, adminProductRoutes);
  app.use(`${API_V1_PREFIX}/reservations`, reservationRoutes);
  app.use(`${API_V1_PREFIX}/admin/reservations`, adminReservationRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
