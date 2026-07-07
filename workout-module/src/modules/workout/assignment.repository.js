const prisma = require('../../config/prisma');

const create = (data) =>
  prisma.assignedWorkout.create({
    data,
    include: { workoutPlan: { select: { id: true, name: true, difficulty: true, daysPerWeek: true } } },
  });

const findById = (id, gymId) =>
  prisma.assignedWorkout.findFirst({
    where: { id, gymId },
    include: {
      workoutPlan: {
        include: {
          exercises: { include: { exercise: true }, orderBy: [{ dayNumber: 'asc' }, { order: 'asc' }] },
        },
      },
      notes: { orderBy: { createdAt: 'desc' } },
      history: { orderBy: { completedAt: 'desc' } },
    },
  });

const findMany = ({ gymId, memberId, workoutPlanId, status, skip, take }) =>
  prisma.assignedWorkout.findMany({
    where: {
      gymId,
      ...(memberId ? { memberId } : {}),
      ...(workoutPlanId ? { workoutPlanId } : {}),
      ...(status ? { status } : {}),
    },
    include: { workoutPlan: { select: { id: true, name: true, difficulty: true } } },
    orderBy: { createdAt: 'desc' },
    skip,
    take,
  });

const count = (where) =>
  prisma.assignedWorkout.count({
    where: {
      gymId: where.gymId,
      ...(where.memberId ? { memberId: where.memberId } : {}),
      ...(where.workoutPlanId ? { workoutPlanId: where.workoutPlanId } : {}),
      ...(where.status ? { status: where.status } : {}),
    },
  });

const update = (id, data) => prisma.assignedWorkout.update({ where: { id }, data });

const findActiveByMemberAndPlan = (memberId, workoutPlanId) =>
  prisma.assignedWorkout.findFirst({
    where: { memberId, workoutPlanId, status: { in: ['ASSIGNED', 'IN_PROGRESS'] } },
  });

module.exports = { create, findById, findMany, count, update, findActiveByMemberAndPlan };
