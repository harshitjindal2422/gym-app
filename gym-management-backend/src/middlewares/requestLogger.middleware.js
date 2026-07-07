const morgan = require('morgan');
const logger = require('../config/logger');
const config = require('../config/env');

/**
 * HTTP request logger. Uses a verbose format in development for
 * readability, and a compact combined format in production, both piped
 * into winston (which then fans out to console/file/rotating transports).
 */
morgan.token('gymId', (req) => req.tenant?.gymId || '-');
morgan.token('userId', (req) => req.user?.id || '-');

const devFormat = ':method :url :status :response-time ms - gym::gymId user::userId';
const prodFormat = ':remote-addr :method :url :status :res[content-length] - :response-time ms';

const requestLogger = morgan(config.isDevelopment ? devFormat : prodFormat, {
  stream: logger.stream,
});

module.exports = requestLogger;
