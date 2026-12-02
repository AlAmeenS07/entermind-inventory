import { createApp } from '@/app';
import { env } from '@/config/env.config';
import { SHUTDOWN_TIMEOUT_MS } from '@/constants/server.constants';
import { logger } from '@/utils/logger.util';

// Express 5 calls this callback on failure too (e.g. port already in use), passing the error.
const server = createApp().listen(env.PORT, (error) => {
  if (error) {
    logger.fatal({ err: error }, 'Server failed to start');
    process.exit(1);
  }
  logger.info({ port: env.PORT }, 'Server listening');
});

function shutdown(signal: NodeJS.Signals): void {
  logger.info({ signal }, 'Shutting down: no new requests, finishing open ones');

  // If an open request hangs, do not block the deployment forever.
  const forceExit = setTimeout(() => {
    logger.error('Shutdown timed out, forcing exit');
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS);
  forceExit.unref();

  server.close((error) => {
    if (error) {
      logger.error({ err: error }, 'Error while closing server');
      process.exitCode = 1;
      return;
    }
    logger.info('Server closed');
  });
}

// SIGINT = Ctrl+C in the terminal; SIGTERM = how Docker and cloud hosts stop a process.
process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
