const ApiError = require('../utils/ApiError');
const messages = require('../constants/messages');

/**
 * Tenant Resolution Middleware
 * ----------------------------
 * Multi-tenancy in this system is row-level: every tenant-owned table
 * carries a `gymId` column, and every query is scoped with
 * `where: { gymId: req.tenant.gymId }`.
 *
 * FOUNDATION PHASE NOTE:
 * Authentication/JWT is not implemented yet. Once it is, `req.tenant.gymId`
 * will be derived from the authenticated user's token payload
 * (`req.user.gymId`) for staff/member roles, so a client can never spoof
 * another gym's data by passing a different header/param.
 *
 * Until then, this middleware supports resolving gymId from (in order):
 *   1. req.user.gymId       (post-auth, highest priority — not wired yet)
 *   2. x-gym-id header      (useful for early manual/Postman testing)
 *   3. req.params.gymId     (for gym-scoped nested routes)
 *
 * SUPER_ADMIN routes that operate across all tenants should skip this
 * middleware entirely and rely on RBAC checks instead.
 */
function resolveTenant(req, res, next) {
  const gymId = req.user?.gymId || req.headers['x-gym-id'] || req.params?.gymId;

  if (!gymId) {
    return next(ApiError.badRequest(messages.TENANT.MISSING_GYM_ID));
  }

  req.tenant = { gymId: String(gymId) };
  next();
}

/**
 * Use on routes that are explicitly tenant-scoped but should not hard-fail
 * when gymId is absent (e.g. an endpoint that behaves differently for
 * platform-level vs tenant-level callers).
 */
function optionalTenant(req, res, next) {
  const gymId = req.user?.gymId || req.headers['x-gym-id'] || req.params?.gymId;
  req.tenant = { gymId: gymId ? String(gymId) : null };
  next();
}

module.exports = { resolveTenant, optionalTenant };
