const { Prisma } = require('@prisma/client');
const ApiError = require('../utils/ApiError');
const httpStatusCodes = require('../constants/httpStatusCodes');
const messages = require('../constants/messages');
const logger = require('../config/logger');
const config = require('../config/env');

/**
 * Normalizes ANY thrown error (ApiError, Prisma error, express-validator
 * error, jwt error, or a raw programmer bug) into a consistent ApiError
 * instance, so the final handler below has a single shape to serialize.
 */
function normalizeError(err) {
  if (err instanceof ApiError) return err;

  // Prisma known request errors (unique constraint, not found, etc.)
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2002':
        return ApiError.conflict(
          `Duplicate value for field(s): ${(err.meta?.target || []).join(', ')}`
        );
      case 'P2025':
        return ApiError.notFound('The requested record does not exist.');
      case 'P2003':
        return ApiError.badRequest('Invalid reference to a related record.');
      default:
        return ApiError.badRequest('Database request error.', [{ code: err.code }]);
    }
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    return ApiError.badRequest('Invalid data provided to the database layer.');
  }

  // JWT errors (thrown by jsonwebtoken before auth module wraps them)
  if (err.name === 'JsonWebTokenError') return ApiError.unauthorized('Invalid token.');
  if (err.name === 'TokenExpiredError') return ApiError.unauthorized('Token has expired.');

  // Multer file upload errors
  if (err.name === 'MulterError') return ApiError.badRequest(`File upload error: ${err.message}`);

  // Unknown / programmer error -> do not leak details, mark non-operational.
  return new ApiError(
    httpStatusCodes.INTERNAL_SERVER_ERROR,
    messages.GENERIC.INTERNAL_ERROR,
    [],
    false,
    err.stack
  );
}

/**
 * Global Error Handler
 * --------------------
 * Registered LAST in app.js (after all routes). Every `next(error)` call
 * and every synchronous throw inside an asyncHandler-wrapped controller
 * ends up here.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const error = normalizeError(err);

  const logPayload = {
    method: req.method,
    path: req.originalUrl,
    statusCode: error.statusCode,
    gymId: req.tenant?.gymId,
    userId: req.user?.id,
    stack: error.stack,
  };

  if (!error.isOperational || error.statusCode >= 500) {
    logger.error(`${error.message}`, logPayload);
  } else {
    logger.warn(`${error.message}`, logPayload);
  }

  const responseBody = {
    success: false,
    statusCode: error.statusCode,
    message: error.message,
    errors: error.errors && error.errors.length ? error.errors : undefined,
  };

  // Only leak stack traces outside production.
  if (!config.isProduction) {
    responseBody.stack = error.stack;
  }

  res.status(error.statusCode).json(responseBody);
}

module.exports = errorHandler;
