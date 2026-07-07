const prisma = require('../../config/prisma');

const create = (data) => prisma.exercise.create({ data });

const findById = (id, gymId) =>
  prisma.exercise.findFirst({
    where: { id, OR: [{ gymId }, { gymId: null }] },
    include: { category: true, videos: true },
  });

const findMany = ({ gymId, categoryId, difficulty, muscleGroup, search, isActive, skip, take }) =>
  prisma.exercise.findMany({
    where: {
      OR: [{ gymId }, { gymId: null }],
      ...(categoryId ? { categoryId } : {}),
      ...(difficulty ? { difficulty } : {}),
      ...(muscleGroup ? { muscleGroups: { has: muscleGroup } } : {}),
      ...(isActive !== undefined ? { isActive } : {}),
      ...(search ? { name: { contains: search, mode: 'insensitive' } } : {}),
    },
    include: { category: { select: { id: true, name: true } } },
    orderBy: { name: 'asc' },
    skip,
    take,
  });

const count = (where) =>
  prisma.exercise.count({
    where: {
      OR: [{ gymId: where.gymId }, { gymId: null }],
      ...(where.categoryId ? { categoryId: where.categoryId } : {}),
      ...(where.difficulty ? { difficulty: where.difficulty } : {}),
      ...(where.muscleGroup ? { muscleGroups: { has: where.muscleGroup } } : {}),
      ...(where.isActive !== undefined ? { isActive: where.isActive } : {}),
      ...(where.search ? { name: { contains: where.search, mode: 'insensitive' } } : {}),
    },
  });

const update = (id, data) => prisma.exercise.update({ where: { id }, data });

const remove = (id) => prisma.exercise.delete({ where: { id } });

const countPlanUsages = (exerciseId) =>
  prisma.workoutPlanExercise.count({ where: { exerciseId } });

module.exports = { create, findById, findMany, count, update, remove, countPlanUsages };
