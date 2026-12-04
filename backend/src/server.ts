/**
 * Server
 *
 * Starts the app in this order:
 * 1. Checks the database first (fail fast: without it no request can succeed).
 * 2. Accepts HTTP requests.
 * 3. Starts the expiry job, which gives stock back from overdue reservations every 30 seconds.
 * 4. Stops cleanly on SIGINT (Ctrl+C) or SIGTERM (Docker or a cloud host):
 *    the expiry job first, then HTTP, then the database, because each one still needs the next.
 *    If shutdown hangs, the process is forced to exit after a timeout.
 * Express 5 calls the listen callback on failure too (for example, port in use).
 */

import type { Server } from 'node:http';

import type { Express } from 'express';

import { createApp } from '@/app';
import { env } from '@/config/env.config';
import { SHUTDOWN_TIMEOUT_MS } from '@/constants/server.constants';
import { disconnectDatabase } from '@/db/prisma.client';
import { healthService } from '@/di/health.container';
import { reservationExpiryJob } from '@/di/reservation.container';
import { logger } from '@/utils/logger.util';

function listen(app: Express, port: number): Promise<Server> {
  return new Promise((resolve, reject) => {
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

  const forceExit = setTimeout(() => {
    logger.error('Shutdown timed out, forcing exit');
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS);
  forceExit.unref();

  try {
    await reservationExpiryJob.stop();
    logger.info('Reservation expiry job stopped');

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
  await healthService.checkDatabase();
  logger.info('Database connected');

  const server = await listen(createApp(), env.PORT);
  logger.info({ port: env.PORT }, 'Server listening');

  reservationExpiryJob.start();
  logger.info('Reservation expiry job started');

  process.once('SIGINT', (signal) => void stopServer(server, signal));
  process.once('SIGTERM', (signal) => void stopServer(server, signal));
}

startServer().catch((error: unknown) => {
  logger.fatal({ err: error }, 'Startup failed');
  process.exit(1);
});
