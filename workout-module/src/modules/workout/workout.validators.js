const Joi = require('joi');
const {
  WORKOUT_DIFFICULTY,
  WORKOUT_GOAL,
  WORKOUT_PLAN_STATUS,
  ASSIGNED_WORKOUT_STATUS,
  VIDEO_SOURCE,
} = require('../../constants/workout.constants');

/* ------------------------------- Categories ------------------------------ */

const createCategorySchema = Joi.object({
  name: Joi.string().trim().min(2).max(60).required(),
  description: Joi.string().trim().max(500).allow('', null),
});

const updateCategorySchema = Joi.object({
  name: Joi.string().trim().min(2).max(60),
  description: Joi.string().trim().max(500).allow('', null),
  isActive: Joi.boolean(),
}).min(1);

/* -------------------------------- Exercises ------------------------------- */

const createExerciseSchema = Joi.object({
  categoryId: Joi.string().uuid().required(),
  name: Joi.string().trim().min(2).max(100).required(),
  description: Joi.string().trim().max(1000).allow('', null),
  instructions: Joi.string().trim().max(5000).allow('', null),
  muscleGroups: Joi.array().items(Joi.string().trim().max(40)).default([]),
  equipment: Joi.array().items(Joi.string().trim().max(40)).default([]),
  difficulty: Joi.string()
    .valid(...Object.values(WORKOUT_DIFFICULTY))
    .default(WORKOUT_DIFFICULTY.BEGINNER),
  caloriesPerMinute: Joi.number().positive().allow(null),
  thumbnailUrl: Joi.string().uri().allow('', null),
});

const updateExerciseSchema = createExerciseSchema
  .fork(['categoryId', 'name'], (s) => s.optional())
  .min(1);

/* ---------------------------------- Plans ---------------------------------- */

const planExerciseSchema = Joi.object({
  exerciseId: Joi.string().uuid().required(),
  dayNumber: Joi.number().integer().min(1).max(14).required(),
  order: Joi.number().integer().min(0).default(0),
  sets: Joi.number().integer().min(1).max(20).default(3),
  reps: Joi.number().integer().min(1).max(200).allow(null),
  durationSeconds: Joi.number().integer().min(1).allow(null),
  restSeconds: Joi.number().integer().min(0).default(60),
  notes: Joi.string().trim().max(500).allow('', null),
});

const createPlanSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  description: Joi.string().trim().max(1000).allow('', null),
  goal: Joi.string()
    .valid(...Object.values(WORKOUT_GOAL))
    .default(WORKOUT_GOAL.GENERAL_FITNESS),
  difficulty: Joi.string()
    .valid(...Object.values(WORKOUT_DIFFICULTY))
    .default(WORKOUT_DIFFICULTY.BEGINNER),
  durationWeeks: Joi.number().integer().min(1).max(52).default(4),
  daysPerWeek: Joi.number().integer().min(1).max(7).default(3),
  isTemplate: Joi.boolean().default(false),
  exercises: Joi.array().items(planExerciseSchema).min(1),
});

const updatePlanSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100),
  description: Joi.string().trim().max(1000).allow('', null),
  goal: Joi.string().valid(...Object.values(WORKOUT_GOAL)),
  difficulty: Joi.string().valid(...Object.values(WORKOUT_DIFFICULTY)),
  durationWeeks: Joi.number().integer().min(1).max(52),
  daysPerWeek: Joi.number().integer().min(1).max(7),
  isTemplate: Joi.boolean(),
  exercises: Joi.array().items(planExerciseSchema).min(1),
}).min(1);

const changePlanStatusSchema = Joi.object({
  status: Joi.string()
    .valid(...Object.values(WORKOUT_PLAN_STATUS))
    .required(),
});

/* ------------------------------- Assignments ------------------------------- */

const assignWorkoutSchema = Joi.object({
  memberId: Joi.string().uuid().required(),
  workoutPlanId: Joi.string().uuid().required(),
  startDate: Joi.date().iso().required(),
  endDate: Joi.date().iso().greater(Joi.ref('startDate')).allow(null),
});

const updateAssignmentStatusSchema = Joi.object({
  status: Joi.string()
    .valid(...Object.values(ASSIGNED_WORKOUT_STATUS))
    .required(),
  progressPercent: Joi.number().integer().min(0).max(100),
});

const rescheduleAssignmentSchema = Joi.object({
  startDate: Joi.date().iso(),
  endDate: Joi.date().iso(),
}).min(1);

/* -------------------------------- Trainer Notes ------------------------------- */

const addNoteSchema = Joi.object({
  note: Joi.string().trim().min(1).max(2000).required(),
  isPrivate: Joi.boolean().default(false),
});

const updateNoteSchema = Joi.object({
  note: Joi.string().trim().min(1).max(2000),
  isPrivate: Joi.boolean(),
}).min(1);

/* -------------------------------- Videos ------------------------------- */

const addVideoSchema = Joi.object({
  exerciseId: Joi.string().uuid(),
  workoutPlanId: Joi.string().uuid(),
  title: Joi.string().trim().min(2).max(150).required(),
  description: Joi.string().trim().max(1000).allow('', null),
  source: Joi.string()
    .valid(...Object.values(VIDEO_SOURCE))
    .required(),
  url: Joi.string()
    .uri()
    .when('source', {
      is: Joi.valid(VIDEO_SOURCE.YOUTUBE, VIDEO_SOURCE.VIMEO, VIDEO_SOURCE.EXTERNAL),
      then: Joi.required(),
    }),
}).or('exerciseId', 'workoutPlanId');

/* -------------------------------- History ------------------------------- */

const logHistorySchema = Joi.object({
  // Only used when staff logs on behalf of a member; ignored for MEMBER callers.
  memberId: Joi.string().uuid(),
  dayNumber: Joi.number().integer().min(1).max(14).required(),
  durationMinutes: Joi.number().integer().min(1).allow(null),
  caloriesBurned: Joi.number().positive().allow(null),
  exercisesDone: Joi.array().items(
    Joi.object({
      exerciseId: Joi.string().uuid().required(),
      setsCompleted: Joi.number().integer().min(0),
      repsCompleted: Joi.number().integer().min(0),
      weightUsed: Joi.number().min(0),
    })
  ),
  rating: Joi.number().integer().min(1).max(5),
  feedback: Joi.string().trim().max(1000).allow('', null),
});

module.exports = {
  createCategorySchema,
  updateCategorySchema,
  createExerciseSchema,
  updateExerciseSchema,
  createPlanSchema,
  updatePlanSchema,
  changePlanStatusSchema,
  assignWorkoutSchema,
  updateAssignmentStatusSchema,
  rescheduleAssignmentSchema,
  addNoteSchema,
  updateNoteSchema,
  addVideoSchema,
  logHistorySchema,
};
