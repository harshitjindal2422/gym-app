const prisma = require('../../config/prisma');

const create = (data) => prisma.workoutHistory.create({ data });

const findByAssignment = (assignedWorkoutId, { skip, take } = {}) =>
  prisma.workoutHistory.findMany({
    where: { assignedWorkoutId },
    orderBy: { completedAt: 'desc' },
    skip,
    take,
  });

const findByMember = ({ memberId, gymId, from, to, skip, take }) =>
  prisma.workoutHistory.findMany({
    where: {
      memberId,
      assignedWorkout: { gymId },
      ...(from || to
        ? { completedAt: { ...(from ? { gte: new Date(from) } : {}), ...(to ? { lte: new Date(to) } : {}) } }
        : {}),
    },
    include: { assignedWorkout: { include: { workoutPlan: { select: { id: true, name: true } } } } },
    orderBy: { completedAt: 'desc' },
    skip,
    take,
  });

const countByMember = ({ memberId, gymId, from, to }) =>
  prisma.workoutHistory.count({
    where: {
      memberId,
      assignedWorkout: { gymId },
      ...(from || to
        ? { completedAt: { ...(from ? { gte: new Date(from) } : {}), ...(to ? { lte: new Date(to) } : {}) } }
        : {}),
    },
  });

const aggregateForMember = (memberId, gymId) =>
  prisma.workoutHistory.aggregate({
    where: { memberId, assignedWorkout: { gymId } },
    _count: { _all: true },
    _sum: { durationMinutes: true, caloriesBurned: true },
    _avg: { rating: true },
  });

module.exports = { create, findByAssignment, findByMember, countByMember, aggregateForMember };
