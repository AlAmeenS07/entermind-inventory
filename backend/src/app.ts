import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';

import { env } from '@/config/env.config';
import { JSON_BODY_LIMIT } from '@/constants/server.constants';
import { healthRoutes } from '@/routes/health.routes';

// Builds the app without starting it, so tests can use it without opening a port.
export function createApp(): Express {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.WEB_ORIGIN }));
  app.use(express.json({ limit: JSON_BODY_LIMIT }));

  app.use('/api/health', healthRoutes);

  return app;
}
