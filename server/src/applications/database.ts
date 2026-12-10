import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../generated/prisma/client';

import { logger } from './logger';

const connectionString = `${process.env.DATABASE_URL}`;

const adapter = new PrismaPg({ connectionString });
const db = new PrismaClient({
  adapter,
  log: [
    {
      emit: 'event',
      level: 'query',
    },
    {
      emit: 'event',
      level: 'error',
    },
    {
      emit: 'event',
      level: 'info',
    },
    {
      emit: 'event',
      level: 'warn',
    },
  ],
});

// db.$on('error', (e) => {
//   logger.error(e);
// });

// db.$on('warn', (e) => {
//   logger.warn(e);
// });

// db.$on('info', (e) => {
//   logger.info(e);
// });

// db.$on('query', (e) => {
//   logger.info(e);
// });

export { db };
