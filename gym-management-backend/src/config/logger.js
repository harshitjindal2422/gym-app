/**
 * Winston Logger Configuration
 * ----------------------------
 * - Console transport (colorized) for local development.
 * - Daily rotating file transports for combined + error logs in all envs.
 * - JSON structured format in files so logs are easily parsed by
 *   log aggregators (ELK, Loki, CloudWatch, etc.) in production.
 */

const path = require('path');
const winston = require('winston');
require('winston-daily-rotate-file');
const config = require('./env');

const { combine, timestamp, printf, colorize, errors, json } = winston.format;

const logDir = path.join(process.cwd(), config.logging.dir);

const consoleFormat = combine(
  colorize(),
  timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  errors({ stack: true }),
  printf(({ level, message, timestamp: ts, stack, ...meta }) => {
    const metaStr = Object.keys(meta).length ? JSON.stringify(meta) : '';
    return `[${ts}] ${level}: ${stack || message} ${metaStr}`;
  })
);

const fileFormat = combine(timestamp(), errors({ stack: true }), json());

const transports = [
  new winston.transports.DailyRotateFile({
    filename: path.join(logDir, 'error-%DATE%.log'),
    datePattern: 'YYYY-MM-DD',
    level: 'error',
    maxFiles: '30d',
    maxSize: '20m',
    format: fileFormat,
  }),
  new winston.transports.DailyRotateFile({
    filename: path.join(logDir, 'combined-%DATE%.log'),
    datePattern: 'YYYY-MM-DD',
    maxFiles: '30d',
    maxSize: '20m',
    format: fileFormat,
  }),
];

if (!config.isProduction) {
  transports.push(
    new winston.transports.Console({
      format: consoleFormat,
    })
  );
}

const logger = winston.createLogger({
  level: config.logging.level,
  levels: winston.config.npm.levels,
  format: fileFormat,
  defaultMeta: { service: 'gym-management-backend' },
  transports,
  exitOnError: false,
});

/**
 * Stream object so morgan (HTTP request logging) can pipe into winston.
 */
logger.stream = {
  write: (message) => logger.http(message.trim()),
};

module.exports = logger;
