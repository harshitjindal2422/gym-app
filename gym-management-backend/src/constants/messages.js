/**
 * Centralized Messages
 * --------------------
 * Keeps user-facing strings in one place: easier to keep tone consistent,
 * and a prerequisite for future i18n (swap this module for a translator).
 */
module.exports = Object.freeze({
  GENERIC: {
    SUCCESS: 'Request completed successfully.',
    CREATED: 'Resource created successfully.',
    UPDATED: 'Resource updated successfully.',
    DELETED: 'Resource deleted successfully.',
    NOT_FOUND: 'The requested resource was not found.',
    INTERNAL_ERROR: 'Something went wrong. Please try again later.',
    VALIDATION_ERROR: 'Validation failed for one or more fields.',
    UNAUTHORIZED: 'You are not authorized to perform this action.',
    FORBIDDEN: 'You do not have permission to access this resource.',
    ROUTE_NOT_FOUND: 'The requested API route does not exist.',
  },
  TENANT: {
    MISSING_GYM_ID: 'Gym context (gymId) is required for this request.',
    GYM_NOT_FOUND: 'Gym not found or inactive.',
  },
  RATE_LIMIT: {
    TOO_MANY_REQUESTS: 'Too many requests from this IP. Please try again later.',
  },
});
