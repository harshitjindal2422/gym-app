/**
 * asyncHandler
 * ------------
 * Wraps an async Express route/controller handler so any rejected promise
 * (or thrown error) is automatically forwarded to `next(error)` — meaning
 * every controller across every module can skip try/catch blocks entirely
 * and just `throw new ApiError(...)`.
 *
 * Usage:
 *   router.get('/', asyncHandler(async (req, res) => { ... }));
 */
const asyncHandler = (requestHandler) => (req, res, next) => {
  Promise.resolve(requestHandler(req, res, next)).catch(next);
};

module.exports = asyncHandler;
