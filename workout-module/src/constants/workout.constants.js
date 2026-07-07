/**
 * Workout Management Module — constants
 * --------------------------------------
 * Mirrors the Prisma enums in prisma/workout.schema.prisma. Keep both in sync.
 */

const WORKOUT_DIFFICULTY = Object.freeze({
  BEGINNER: 'BEGINNER',
  INTERMEDIATE: 'INTERMEDIATE',
  ADVANCED: 'ADVANCED',
});

const WORKOUT_GOAL = Object.freeze({
  WEIGHT_LOSS: 'WEIGHT_LOSS',
  MUSCLE_GAIN: 'MUSCLE_GAIN',
  ENDURANCE: 'ENDURANCE',
  FLEXIBILITY: 'FLEXIBILITY',
  GENERAL_FITNESS: 'GENERAL_FITNESS',
  REHABILITATION: 'REHABILITATION',
});

const WORKOUT_PLAN_STATUS = Object.freeze({
  DRAFT: 'DRAFT',
  ACTIVE: 'ACTIVE',
  COMPLETED: 'COMPLETED',
  ARCHIVED: 'ARCHIVED',
});

const ASSIGNED_WORKOUT_STATUS = Object.freeze({
  ASSIGNED: 'ASSIGNED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  SKIPPED: 'SKIPPED',
  CANCELLED: 'CANCELLED',
});

const VIDEO_SOURCE = Object.freeze({
  UPLOAD: 'UPLOAD',
  YOUTUBE: 'YOUTUBE',
  VIMEO: 'VIMEO',
  EXTERNAL: 'EXTERNAL',
});

// Roles allowed to author workout content (categories, exercises, plans, videos).
// Adjust if you want FRONT_DESK excluded/included differently.
const WORKOUT_AUTHOR_ROLES = ['GYM_OWNER', 'GYM_MANAGER', 'TRAINER'];

// Roles allowed to assign workouts to members / write trainer notes.
const WORKOUT_ASSIGNER_ROLES = ['GYM_OWNER', 'GYM_MANAGER', 'TRAINER'];

const MAX_VIDEO_SIZE_BYTES = 100 * 1024 * 1024; // 100MB
const ALLOWED_VIDEO_MIME_TYPES = ['video/mp4', 'video/quicktime', 'video/x-matroska', 'video/webm'];

module.exports = {
  WORKOUT_DIFFICULTY,
  WORKOUT_GOAL,
  WORKOUT_PLAN_STATUS,
  ASSIGNED_WORKOUT_STATUS,
  VIDEO_SOURCE,
  WORKOUT_AUTHOR_ROLES,
  WORKOUT_ASSIGNER_ROLES,
  MAX_VIDEO_SIZE_BYTES,
  ALLOWED_VIDEO_MIME_TYPES,
};
