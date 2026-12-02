import type { Server } from 'node:http';

import type { Express } from 'express';

import { createApp } from '@/app';
import { env } from '@/config/env.config';
import { SHUTDOWN_TIMEOUT_MS } from '@/constants/server.constants';
import { disconnectDatabase } from '@/db/prisma.client';
import { healthService } from '@/di/health.container';
import { logger } from '@/utils/logger.util';

function listen(app: Express, port: number): Promise<Server> {
  return new Promise((resolve, reject) => {
    // Express 5 calls this callback on failure too (e.g. port already in use), passing the error.
    const server = app.listen(port, (error) => (error ? reject(error) : resolve(server)));
  });
}

function closeServer(server: Server): Promise<void> {
  return new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
}

async function stopServer(server: Server, signal: NodeJS.Signals): Promise<void> {
  logger.info({ signal }, 'Shutting down');

  // If an open request hangs, do not block the deployment forever.
  const forceExit = setTimeout(() => {
    logger.error('Shutdown timed out, forcing exit');
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS);
  forceExit.unref();

  try {
    // HTTP first: requests that are still finishing may need the database.
    await closeServer(server);
    logger.info('HTTP server closed');

    await disconnectDatabase();
    logger.info('Database disconnected');
  } catch (error) {
    logger.error({ err: error }, 'Error during shutdown');
    process.exitCode = 1;
  }
}

async function startServer(): Promise<void> {
  // 1. Fail fast: without the database no request can succeed, so do not accept traffic.
  await healthService.checkDatabase();
  logger.info('Database connected');

  // 2. Accept HTTP requests.
  const server = await listen(createApp(), env.PORT);
  logger.info({ port: env.PORT }, 'Server listening');

  // 3. Stop cleanly on Ctrl+C (SIGINT) or when Docker / a cloud host stops the process (SIGTERM).
  process.once('SIGINT', (signal) => void stopServer(server, signal));
  process.once('SIGTERM', (signal) => void stopServer(server, signal));
}

startServer().catch((error: unknown) => {
  logger.fatal({ err: error }, 'Startup failed');
  process.exit(1);
});
