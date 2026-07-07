/**
 * Prisma Client Singleton
 * -----------------------
 * Prevents exhausting DB connections in development (nodemon hot-reloads
 * would otherwise spawn a new PrismaClient on every restart) by caching
 * the instance on the global object. In production a single instance
 * per process is created normally.
 */

const { PrismaClient } = require('@prisma/client');
const logger = require('./logger');
const config = require('./env');

const prismaLogLevels = config.isDevelopment
  ? [
      { emit: 'event', level: 'query' },
      { emit: 'event', level: 'warn' },
      { emit: 'event', level: 'error' },
    ]
  : [
      { emit: 'event', level: 'warn' },
      { emit: 'event', level: 'error' },
    ];

function createPrismaClient() {
  const client = new PrismaClient({
    log: prismaLogLevels,
    errorFormat: config.isDevelopment ? 'pretty' : 'minimal',
  });

  client.$on('warn', (e) => logger.warn(`Prisma Warning: ${e.message}`));
  client.$on('error', (e) => logger.error(`Prisma Error: ${e.message}`));

  if (config.isDevelopment) {
    client.$on('query', (e) => {
      logger.debug(`Prisma Query: ${e.query} | Params: ${e.params} | Duration: ${e.duration}ms`);
    });
  }

  return client;
}

// Cache across hot-reloads in development to avoid "too many connections".
const globalForPrisma = globalThis;

const prisma = globalForPrisma.__prismaClient || createPrismaClient();

if (config.isDevelopment) {
  globalForPrisma.__prismaClient = prisma;
}

/**
 * Verifies DB connectivity at boot. Called explicitly from server.js
 * so we control startup ordering (fail fast before opening the HTTP port).
 */
async function connectDatabase() {
  try {
    await prisma.$connect();
    logger.info('PostgreSQL connected successfully via Prisma.');
  } catch (error) {
    logger.error(`Database connection failed: ${error.message}`);
    throw error;
  }
}

async function disconnectDatabase() {
  await prisma.$disconnect();
  logger.info('Database connection closed.');
}

module.exports = {
  prisma,
  connectDatabase,
  disconnectDatabase,
};
