const ApiError = require('../../utils/ApiError');
const historyRepo = require('./history.repository');
const assignmentService = require('./assignment.service');
const assignmentRepo = require('./assignment.repository');

const logCompletion = async ({
  gymId,
  memberId,
  assignedWorkoutId,
  dayNumber,
  durationMinutes,
  caloriesBurned,
  exercisesDone,
  rating,
  feedback,
}) => {
  const assignment = await assignmentService.getAssignment(assignedWorkoutId, gymId);
  if (assignment.memberId !== memberId) {
    throw new ApiError(403, 'You can only log workouts assigned to you');
  }
  if (['CANCELLED', 'COMPLETED'].includes(assignment.status)) {
    throw new ApiError(400, `Cannot log a workout for a ${assignment.status.toLowerCase()} assignment`);
  }

  const entry = await historyRepo.create({
    assignedWorkoutId,
    memberId,
    dayNumber,
    durationMinutes,
    caloriesBurned,
    exercisesDone,
    rating,
    feedback,
  });

  // Recompute progress based on total completed sessions vs. the plan's expected total.
  const daysPerWeek = assignment.workoutPlan?.daysPerWeek || 1;
  const durationWeeks = assignment.workoutPlan?.durationWeeks || 1;
  const totalSessions = daysPerWeek * durationWeeks;
  const completedSessions = (await historyRepo.countByMember({ memberId, gymId })) || 1;
  const progressPercent = Math.min(100, Math.round((completedSessions / totalSessions) * 100));

  await assignmentRepo.update(assignedWorkoutId, {
    progressPercent,
    status: progressPercent >= 100 ? 'COMPLETED' : 'IN_PROGRESS',
  });

  return entry;
};

const getAssignmentHistory = async (assignedWorkoutId, gymId, { page = 1, limit = 20 } = {}) => {
  await assignmentService.getAssignment(assignedWorkoutId, gymId);
  const skip = (page - 1) * limit;
  return historyRepo.findByAssignment(assignedWorkoutId, { skip, take: limit });
};

const getMemberHistory = async ({ memberId, gymId, from, to, page = 1, limit = 20 }) => {
  const skip = (page - 1) * limit;
  const filters = { memberId, gymId, from, to };
  const [items, total, stats] = await Promise.all([
    historyRepo.findByMember({ ...filters, skip, take: limit }),
    historyRepo.countByMember(filters),
    historyRepo.aggregateForMember(memberId, gymId),
  ]);
  return {
    items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    stats: {
      totalSessions: stats._count._all,
      totalMinutes: stats._sum.durationMinutes || 0,
      totalCalories: stats._sum.caloriesBurned || 0,
      averageRating: stats._avg.rating ? Number(stats._avg.rating.toFixed(2)) : null,
    },
  };
};

module.exports = { logCompletion, getAssignmentHistory, getMemberHistory };
