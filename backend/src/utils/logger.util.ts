import { pino } from 'pino';

import { env } from '@/config/env.config';

const LOG_LEVEL = 'info';

// Readable coloured logs while developing; plain JSON in production for log tools.
export const logger = pino({
  level: LOG_LEVEL,
  ...(env.NODE_ENV === 'development' && {
    transport: { target: 'pino-pretty', options: { colorize: true } },
  }),
});
