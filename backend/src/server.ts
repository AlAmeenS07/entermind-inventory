import type { Server } from 'node:http';

import type { Express } from 'express';

import { createApp } from '@/app';
import { env } from '@/config/env.config';
import { registerShutdown } from '@/server.shutdown';
import { healthService } from '@/services/health.service';
import { logger } from '@/utils/logger.util';

function listen(app: Express, port: number): Promise<Server> {
  return new Promise((resolve, reject) => {
    // Express 5 calls this callback on failure too (e.g. port already in use), passing the error.
    const server = app.listen(port, (error) => (error ? reject(error) : resolve(server)));
  });
}

async function start(): Promise<void> {
  // 1. Fail fast: without the database no request can succeed, so do not accept traffic.
  await healthService.checkDatabase();
  logger.info('Database connected');

  // 2. Accept HTTP requests.
  const server = await listen(createApp(), env.PORT);
  logger.info({ port: env.PORT }, 'Server listening');

  // 3. Close everything cleanly on Ctrl+C or when the host stops the process.
  registerShutdown(server);
}

start().catch((error: unknown) => {
  logger.fatal({ err: error }, 'Startup failed');
  process.exit(1);
});
