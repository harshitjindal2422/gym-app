const http = require('http');
const { Server: SocketIOServer } = require('socket.io');

const config = require('./config/env');
const logger = require('./config/logger');
const { connectDatabase, disconnectDatabase } = require('./config/database');
const app = require('./app');

const httpServer = http.createServer(app);

/**
 * Socket.io is attached to the same HTTP server (not a separate port) so
 * it shares the same TLS termination / reverse proxy config in production.
 * Namespacing/room logic (e.g. per-gym rooms `gym:${gymId}`) will be added
 * once auth exists and sockets can be authenticated.
 */
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: config.clientUrl,
    credentials: true,
  },
});

io.on('connection', (socket) => {
  logger.info(`Socket connected: ${socket.id}`);

  socket.on('disconnect', (reason) => {
    logger.info(`Socket disconnected: ${socket.id} (${reason})`);
  });
});

// Make io available to controllers/services via req.app.get('io').
app.set('io', io);

let server;

/**
 * Boot sequence: verify DB connectivity BEFORE opening the HTTP port.
 * This ensures the app never reports "healthy" while unable to serve
 * any real request that touches the database.
 */
async function startServer() {
  try {
    await connectDatabase();

    server = httpServer.listen(config.port, () => {
      logger.info(`Server running in ${config.env} mode on port ${config.port}`);
      logger.info(`API base URL: http://localhost:${config.port}/api/${config.apiVersion}`);
    });
  } catch (error) {
    logger.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
}

/**
 * Graceful shutdown: stop accepting new connections, let in-flight
 * requests finish, close the DB pool, then exit. Prevents dropped
 * requests and connection leaks during deploys/restarts.
 */
async function gracefulShutdown(signal) {
  logger.warn(`Received ${signal}. Starting graceful shutdown...`);

  if (server) {
    server.close(async () => {
      logger.info('HTTP server closed.');
      await disconnectDatabase();
      process.exit(0);
    });

    // Force-exit if shutdown hangs beyond 10s.
    setTimeout(() => {
      logger.error('Forced shutdown after timeout.');
      process.exit(1);
    }, 10_000).unref();
  } else {
    process.exit(0);
  }
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

process.on('unhandledRejection', (reason) => {
  logger.error(`Unhandled Rejection: ${reason instanceof Error ? reason.stack : reason}`);
  // Let the process crash intentionally on unhandled rejections in
  // production so an orchestrator (PM2/Docker/K8s) can restart it clean,
  // rather than continuing in a possibly corrupted state.
  if (config.isProduction) {
    gracefulShutdown('unhandledRejection');
  }
});

process.on('uncaughtException', (error) => {
  logger.error(`Uncaught Exception: ${error.stack}`);
  gracefulShutdown('uncaughtException');
});

startServer();

module.exports = { httpServer, io };
