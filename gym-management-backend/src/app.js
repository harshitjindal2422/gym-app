const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');

const config = require('./config/env');
const messages = require('./constants/messages');
const httpStatusCodes = require('./constants/httpStatusCodes');
const requestLogger = require('./middlewares/requestLogger.middleware');
const notFound = require('./middlewares/notFound.middleware');
const errorHandler = require('./middlewares/errorHandler.middleware');
const v1Routes = require('./api/v1/routes');

const app = express();

/**
 * Trust the first proxy hop (nginx/Render/Heroku/etc.) so req.ip and
 * rate-limiting see the real client IP instead of the proxy's.
 */
app.set('trust proxy', 1);

// ------------------------------------------------------------------
// Security & core middleware
// ------------------------------------------------------------------
app.use(helmet());
app.use(
  cors({
    origin: config.clientUrl,
    credentials: true,
  })
);
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use(requestLogger);

/**
 * Global rate limiter. Module-specific stricter limiters (e.g. login,
 * OTP) can be layered on top of individual routes later.
 */
const globalLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    statusCode: httpStatusCodes.TOO_MANY_REQUESTS,
    message: messages.RATE_LIMIT.TOO_MANY_REQUESTS,
  },
});
app.use(globalLimiter);

// ------------------------------------------------------------------
// Root & versioned API routes
// ------------------------------------------------------------------
app.get('/', (req, res) => {
  res.status(httpStatusCodes.OK).json({
    success: true,
    statusCode: httpStatusCodes.OK,
    message: 'The New Day Fitness API is running.',
    data: {
      apiVersion: config.apiVersion,
      env: config.env,
    },
  });
});

app.get('/health', (req, res) => {
  res.status(httpStatusCodes.OK).json({
    success: true,
    statusCode: httpStatusCodes.OK,
    message: 'OK',
    data: { uptime: process.uptime(), timestamp: new Date().toISOString() },
  });
});

// API Versioning: all v1 feature routes are namespaced under /api/v1
app.use(`/api/${config.apiVersion}`, v1Routes);

// ------------------------------------------------------------------
// 404 + Global error handler (ORDER MATTERS: always registered last)
// ------------------------------------------------------------------
app.use(notFound);
app.use(errorHandler);

module.exports = app;
