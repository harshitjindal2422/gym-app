const prisma = require('../../config/prisma');

const create = ({ exercises, ...data }) =>
  prisma.workoutPlan.create({
    data: {
      ...data,
      exercises: exercises && exercises.length ? { create: exercises } : undefined,
    },
    include: {
      exercises: {
        include: { exercise: true },
        orderBy: [{ dayNumber: 'asc' }, { order: 'asc' }],
      },
    },
  });

const findById = (id, gymId) =>
  prisma.workoutPlan.findFirst({
    where: { id, gymId },
    include: {
      exercises: {
        include: { exercise: { select: { id: true, name: true, muscleGroups: true, difficulty: true } } },
        orderBy: [{ dayNumber: 'asc' }, { order: 'asc' }],
      },
    },
  });

const findMany = ({ gymId, status, goal, difficulty, isTemplate, search, skip, take }) =>
  prisma.workoutPlan.findMany({
    where: {
      gymId,
      ...(status ? { status } : {}),
      ...(goal ? { goal } : {}),
      ...(difficulty ? { difficulty } : {}),
      ...(isTemplate !== undefined ? { isTemplate } : {}),
      ...(search ? { name: { contains: search, mode: 'insensitive' } } : {}),
    },
    orderBy: { createdAt: 'desc' },
    skip,
    take,
  });

const count = (where) =>
  prisma.workoutPlan.count({
    where: {
      gymId: where.gymId,
      ...(where.status ? { status: where.status } : {}),
      ...(where.goal ? { goal: where.goal } : {}),
      ...(where.difficulty ? { difficulty: where.difficulty } : {}),
      ...(where.isTemplate !== undefined ? { isTemplate: where.isTemplate } : {}),
      ...(where.search ? { name: { contains: where.search, mode: 'insensitive' } } : {}),
    },
  });

const update = (id, data) => prisma.workoutPlan.update({ where: { id }, data });

const remove = (id) => prisma.workoutPlan.delete({ where: { id } });

const replaceExercises = (workoutPlanId, exercises) =>
  prisma.$transaction([
    prisma.workoutPlanExercise.deleteMany({ where: { workoutPlanId } }),
    prisma.workoutPlanExercise.createMany({
      data: exercises.map((e) => ({ ...e, workoutPlanId })),
    }),
  ]);

const countActiveAssignments = (workoutPlanId) =>
  prisma.assignedWorkout.count({
    where: { workoutPlanId, status: { in: ['ASSIGNED', 'IN_PROGRESS'] } },
  });

module.exports = { create, findById, findMany, count, update, remove, replaceExercises, countActiveAssignments };
