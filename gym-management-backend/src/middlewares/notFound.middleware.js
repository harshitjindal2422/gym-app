const ApiError = require('../utils/ApiError');
const messages = require('../constants/messages');

/**
 * Catches any request that didn't match a registered route and forwards
 * a consistent 404 ApiError into the global error handler, instead of
 * letting Express send its default HTML "Cannot GET /x" response.
 */
function notFound(req, res, next) {
  next(ApiError.notFound(`${messages.GENERIC.ROUTE_NOT_FOUND} [${req.method} ${req.originalUrl}]`));
}

module.exports = notFound;
