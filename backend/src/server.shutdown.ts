import type { Server } from 'node:http';

import { SHUTDOWN_TIMEOUT_MS } from '@/constants/server.constants';
import { disconnectDatabase } from '@/db/prisma.client';
import { logger } from '@/utils/logger.util';

function closeServer(server: Server): Promise<void> {
  return new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
}

async function shutdown(server: Server, signal: NodeJS.Signals): Promise<void> {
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

export function registerShutdown(server: Server): void {
  // SIGINT = Ctrl+C in the terminal; SIGTERM = how Docker and cloud hosts stop a process.
  process.once('SIGINT', (signal) => void shutdown(server, signal));
  process.once('SIGTERM', (signal) => void shutdown(server, signal));
}
