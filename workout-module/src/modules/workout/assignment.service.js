const ApiError = require('../../utils/ApiError');
const assignmentRepo = require('./assignment.repository');
const planService = require('./plan.service');
const { ASSIGNED_WORKOUT_STATUS } = require('../../constants/workout.constants');

const assignWorkout = async ({ gymId, assignedBy, memberId, workoutPlanId, startDate, endDate }) => {
  const plan = await planService.getPlan(workoutPlanId, gymId);
  if (plan.status === 'ARCHIVED') {
    throw new ApiError(400, 'Cannot assign an archived workout plan');
  }
  const duplicate = await assignmentRepo.findActiveByMemberAndPlan(memberId, workoutPlanId);
  if (duplicate) {
    throw new ApiError(409, 'This member already has an active assignment for this plan');
  }
  return assignmentRepo.create({
    gymId,
    workoutPlanId,
    memberId,
    assignedBy,
    startDate: new Date(startDate),
    endDate: endDate ? new Date(endDate) : null,
  });
};

const listAssignments = async ({ gymId, memberId, workoutPlanId, status, page = 1, limit = 20 }) => {
  const skip = (page - 1) * limit;
  const filters = { gymId, memberId, workoutPlanId, status };
  const [items, total] = await Promise.all([
    assignmentRepo.findMany({ ...filters, skip, take: limit }),
    assignmentRepo.count(filters),
  ]);
  return { items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
};

const getAssignment = async (id, gymId) => {
  const assignment = await assignmentRepo.findById(id, gymId);
  if (!assignment) throw new ApiError(404, 'Assigned workout not found');
  return assignment;
};

const updateStatus = async (id, gymId, status, progressPercent) => {
  if (!Object.values(ASSIGNED_WORKOUT_STATUS).includes(status)) {
    throw new ApiError(400, `Invalid status: ${status}`);
  }
  await getAssignment(id, gymId);
  const data = { status };
  if (progressPercent !== undefined) {
    if (progressPercent < 0 || progressPercent > 100) {
      throw new ApiError(400, 'progressPercent must be between 0 and 100');
    }
    data.progressPercent = progressPercent;
  }
  return assignmentRepo.update(id, data);
};

const reschedule = async (id, gymId, { startDate, endDate }) => {
  await getAssignment(id, gymId);
  return assignmentRepo.update(id, {
    ...(startDate ? { startDate: new Date(startDate) } : {}),
    ...(endDate ? { endDate: new Date(endDate) } : {}),
  });
};

const cancelAssignment = async (id, gymId) => {
  await getAssignment(id, gymId);
  return assignmentRepo.update(id, { status: 'CANCELLED' });
};

module.exports = { assignWorkout, listAssignments, getAssignment, updateStatus, reschedule, cancelAssignment };
