/**
 * Pagination Utility
 * ------------------
 * Every list endpoint across every module (members, staff, payments,
 * equipment, etc.) reuses this so pagination behavior and response shape
 * never drift between modules.
 */

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

/**
 * Reads `page` / `limit` from req.query, sanitizes them, and returns both
 * the Prisma `{ skip, take }` args and the raw pagination values (needed
 * later to build response meta).
 */
function getPaginationParams(query = {}) {
  let page = parseInt(query.page, 10);
  let limit = parseInt(query.limit, 10);

  if (!Number.isInteger(page) || page < 1) page = DEFAULT_PAGE;
  if (!Number.isInteger(limit) || limit < 1) limit = DEFAULT_LIMIT;
  if (limit > MAX_LIMIT) limit = MAX_LIMIT;

  const skip = (page - 1) * limit;

  return { page, limit, skip, take: limit };
}

/**
 * Builds the `meta.pagination` object attached to ApiResponse for list
 * endpoints, given the total record count and the params used to query.
 */
function buildPaginationMeta({ page, limit }, totalItems) {
  const totalPages = Math.max(Math.ceil(totalItems / limit), 1);

  return {
    currentPage: page,
    itemsPerPage: limit,
    totalItems,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
}

module.exports = {
  getPaginationParams,
  buildPaginationMeta,
  DEFAULT_PAGE,
  DEFAULT_LIMIT,
  MAX_LIMIT,
};
