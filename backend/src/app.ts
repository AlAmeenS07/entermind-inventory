import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';

import { env } from '@/config/env.config';
import { errorHandler } from '@/middlewares/error.middleware';
import { notFound } from '@/middlewares/not-found.middleware';
import { requestId } from '@/middlewares/request-id.middleware';
import { authRoutes } from '@/routes/auth.routes';
import { healthRoutes } from '@/routes/health.routes';

// Builds the app without starting it, so tests can use it without opening a port.
export function createApp(): Express {
  const app = express();

  // First, so every response (errors included) carries a request id.
  app.use(requestId);
  app.use(helmet());
  // credentials: lets the browser send the refresh-token cookie from the frontend's origin.
  app.use(cors({ origin: env.WEB_ORIGIN, credentials: true }));
  app.use(express.json());
  app.use(cookieParser());

  app.use('/api/health', healthRoutes);
  app.use('/api/auth', authRoutes);

  // Last: unknown URLs, then every error, become the standard JSON error body.
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
