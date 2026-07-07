/**
 * RBAC Roles
 * ----------
 * SUPER_ADMIN   -> Platform owner, manages all tenants (gyms).
 * GYM_OWNER     -> Owns/administers a single gym (tenant admin).
 * GYM_MANAGER   -> Day-to-day operational manager for a gym.
 * TRAINER       -> Assigned to members, manages sessions/workouts.
 * FRONT_DESK    -> Handles check-ins, walk-ins, basic member ops.
 * MEMBER        -> End customer of a gym.
 *
 * Kept as plain frozen objects/arrays (not DB-driven) because roles are
 * structural to the system, not tenant-configurable data.
 */

const ROLES = Object.freeze({
  SUPER_ADMIN: 'SUPER_ADMIN',
  GYM_OWNER: 'GYM_OWNER',
  GYM_MANAGER: 'GYM_MANAGER',
  TRAINER: 'TRAINER',
  FRONT_DESK: 'FRONT_DESK',
  MEMBER: 'MEMBER',
});

// Convenience groupings for middleware `authorize(...)` calls.
const ROLE_GROUPS = Object.freeze({
  PLATFORM_LEVEL: [ROLES.SUPER_ADMIN],
  TENANT_ADMIN_LEVEL: [ROLES.GYM_OWNER, ROLES.GYM_MANAGER],
  STAFF_LEVEL: [ROLES.GYM_OWNER, ROLES.GYM_MANAGER, ROLES.TRAINER, ROLES.FRONT_DESK],
  ALL_AUTHENTICATED: Object.values(ROLES),
});

module.exports = { ROLES, ROLE_GROUPS };
