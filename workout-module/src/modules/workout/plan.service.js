const ApiError = require('../../utils/ApiError');
const planRepo = require('./plan.repository');
const { WORKOUT_PLAN_STATUS } = require('../../constants/workout.constants');

const validateNoDuplicateOrder = (exercises) => {
  const seen = new Set();
  for (const ex of exercises) {
    const key = `${ex.dayNumber}-${ex.order}`;
    if (seen.has(key)) {
      throw new ApiError(
        400,
        `Duplicate day/order combination (day ${ex.dayNumber}, order ${ex.order}) in plan exercises`
      );
    }
    seen.add(key);
  }
};

const createPlan = async ({ gymId, createdBy, payload }) => {
  if (payload.exercises?.length) validateNoDuplicateOrder(payload.exercises);
  return planRepo.create({
    gymId,
    createdBy,
    name: payload.name,
    description: payload.description,
    goal: payload.goal,
    difficulty: payload.difficulty,
    durationWeeks: payload.durationWeeks,
    daysPerWeek: payload.daysPerWeek,
    isTemplate: !!payload.isTemplate,
    exercises: payload.exercises,
  });
};

const listPlans = async ({ gymId, status, goal, difficulty, isTemplate, search, page = 1, limit = 20 }) => {
  const skip = (page - 1) * limit;
  const filters = { gymId, status, goal, difficulty, isTemplate, search };
  const [items, total] = await Promise.all([
    planRepo.findMany({ ...filters, skip, take: limit }),
    planRepo.count(filters),
  ]);
  return { items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
};

const getPlan = async (id, gymId) => {
  const plan = await planRepo.findById(id, gymId);
  if (!plan) throw new ApiError(404, 'Workout plan not found');
  return plan;
};

const updatePlan = async (id, gymId, payload) => {
  await getPlan(id, gymId);
  const { exercises, ...rest } = payload;
  if (exercises?.length) {
    validateNoDuplicateOrder(exercises);
    await planRepo.replaceExercises(id, exercises);
  }
  if (Object.keys(rest).length) {
    await planRepo.update(id, rest);
  }
  return getPlan(id, gymId);
};

const changeStatus = async (id, gymId, status) => {
  if (!Object.values(WORKOUT_PLAN_STATUS).includes(status)) {
    throw new ApiError(400, `Invalid status: ${status}`);
  }
  await getPlan(id, gymId);
  return planRepo.update(id, { status });
};

const deletePlan = async (id, gymId) => {
  await getPlan(id, gymId);
  const activeAssignments = await planRepo.countActiveAssignments(id);
  if (activeAssignments > 0) {
    throw new ApiError(
      400,
      `Cannot delete plan with ${activeAssignments} active assignment(s). Cancel or complete them first.`
    );
  }
  return planRepo.remove(id);
};

module.exports = { createPlan, listPlans, getPlan, updatePlan, changeStatus, deletePlan };
