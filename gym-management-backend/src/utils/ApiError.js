const httpStatusCodes = require('../constants/httpStatusCodes');

/**
 * ApiError
 * --------
 * All intentional, "operational" errors thrown anywhere in the app
 * (services, repositories, middlewares) should be instances of this class.
 * The global error handler distinguishes these from unexpected programmer
 * errors/bugs, and only exposes operational error messages to clients.
 */
class ApiError extends Error {
  /**
   * @param {number} statusCode - HTTP status code
   * @param {string} message - Human-readable, client-safe message
   * @param {Array<object>} errors - Field-level validation error details
   * @param {boolean} isOperational - Whether this is a known/expected error
   * @param {string} [stack] - Optional pre-existing stack trace
   */
  constructor(
    statusCode = httpStatusCodes.INTERNAL_SERVER_ERROR,
    message = 'Something went wrong',
    errors = [],
    isOperational = true,
    stack = ''
  ) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = isOperational;
    this.success = false;

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  static badRequest(message = 'Bad request', errors = []) {
    return new ApiError(httpStatusCodes.BAD_REQUEST, message, errors);
  }

  static unauthorized(message = 'Unauthorized') {
    return new ApiError(httpStatusCodes.UNAUTHORIZED, message);
  }

  static forbidden(message = 'Forbidden') {
    return new ApiError(httpStatusCodes.FORBIDDEN, message);
  }

  static notFound(message = 'Resource not found') {
    return new ApiError(httpStatusCodes.NOT_FOUND, message);
  }

  static conflict(message = 'Conflict', errors = []) {
    return new ApiError(httpStatusCodes.CONFLICT, message, errors);
  }

  static internal(message = 'Internal server error') {
    return new ApiError(httpStatusCodes.INTERNAL_SERVER_ERROR, message, [], false);
  }
}

module.exports = ApiError;
