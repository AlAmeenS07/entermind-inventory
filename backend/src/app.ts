import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';

import { env } from '@/config/env.config';
import { errorHandler } from '@/middlewares/error.middleware';
import { notFound } from '@/middlewares/not-found.middleware';
import { requestId } from '@/middlewares/request-id.middleware';
import { healthRoutes } from '@/routes/health.routes';

// Builds the app without starting it, so tests can use it without opening a port.
export function createApp(): Express {
  const app = express();

  // First, so every response (errors included) carries a request id.
  app.use(requestId);
  app.use(helmet());
  app.use(cors({ origin: env.WEB_ORIGIN }));
  app.use(express.json());

  app.use('/api/health', healthRoutes);

  // Last: unknown URLs, then every error, become the standard JSON error body.
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
