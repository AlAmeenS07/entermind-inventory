import { pino } from 'pino';

import { env } from '@/config/env.config';

const LOG_LEVEL = 'info';

// Readable coloured logs while developing; plain JSON in production for log tools; nothing in
// tests, so their output shows only results.
export const logger = pino({
  level: env.NODE_ENV === 'test' ? 'silent' : LOG_LEVEL,
  ...(env.NODE_ENV === 'development' && {
    transport: { target: 'pino-pretty', options: { colorize: true } },
  }),
});
