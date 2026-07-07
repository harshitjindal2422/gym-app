const prisma = require('../../config/prisma');

const create = (data) => prisma.workoutCategory.create({ data });

// Visible categories = this gym's own + global (gymId null) ones
const findById = (id, gymId) =>
  prisma.workoutCategory.findFirst({
    where: { id, OR: [{ gymId }, { gymId: null }] },
  });

const findMany = ({ gymId, isActive, search, skip, take }) =>
  prisma.workoutCategory.findMany({
    where: {
      OR: [{ gymId }, { gymId: null }],
      ...(isActive !== undefined ? { isActive } : {}),
      ...(search ? { name: { contains: search, mode: 'insensitive' } } : {}),
    },
    orderBy: { name: 'asc' },
    skip,
    take,
  });

const count = ({ gymId, isActive, search }) =>
  prisma.workoutCategory.count({
    where: {
      OR: [{ gymId }, { gymId: null }],
      ...(isActive !== undefined ? { isActive } : {}),
      ...(search ? { name: { contains: search, mode: 'insensitive' } } : {}),
    },
  });

const update = (id, data) => prisma.workoutCategory.update({ where: { id }, data });

const remove = (id) => prisma.workoutCategory.delete({ where: { id } });

const findByNameAndGym = (name, gymId) =>
  prisma.workoutCategory.findFirst({ where: { name, gymId } });

const countExercisesInCategory = (categoryId) =>
  prisma.exercise.count({ where: { categoryId } });

module.exports = {
  create,
  findById,
  findMany,
  count,
  update,
  remove,
  findByNameAndGym,
  countExercisesInCategory,
};
