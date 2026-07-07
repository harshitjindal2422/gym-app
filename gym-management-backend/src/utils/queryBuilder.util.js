/**
 * Query Builder Utility
 * ---------------------
 * Generic helpers for turning `req.query` into Prisma `where` clauses for
 * search + filtering. Kept generic and reusable so individual module
 * repositories only need to declare which fields are searchable/filterable.
 */

/**
 * Builds a case-insensitive OR-search clause across the given fields.
 *
 * @param {string} searchTerm - value of ?search=
 * @param {string[]} searchableFields - e.g. ['name', 'email', 'phone']
 * @returns {object} Prisma `OR` clause, or {} if no search term provided.
 */
function buildSearchClause(searchTerm, searchableFields = []) {
  if (!searchTerm || searchableFields.length === 0) return {};

  return {
    OR: searchableFields.map((field) => ({
      [field]: { contains: searchTerm, mode: 'insensitive' },
    })),
  };
}

/**
 * Whitelists incoming query filters against an allowed set of fields,
 * preventing arbitrary/unsafe keys from reaching the Prisma query.
 *
 * @param {object} query - req.query
 * @param {string[]} allowedFields - e.g. ['status', 'planType']
 * @returns {object} Sanitized filter object safe to spread into `where`.
 */
function buildFilterClause(query = {}, allowedFields = []) {
  const filters = {};

  allowedFields.forEach((field) => {
    if (query[field] !== undefined && query[field] !== '') {
      filters[field] = query[field];
    }
  });

  return filters;
}

/**
 * Parses `?sortBy=createdAt&sortOrder=desc` into a Prisma `orderBy` clause.
 */
function buildSortClause(query = {}, allowedSortFields = [], defaultSort = { createdAt: 'desc' }) {
  const { sortBy, sortOrder } = query;

  if (!sortBy || !allowedSortFields.includes(sortBy)) {
    return defaultSort;
  }

  return { [sortBy]: sortOrder === 'asc' ? 'asc' : 'desc' };
}

module.exports = {
  buildSearchClause,
  buildFilterClause,
  buildSortClause,
};
