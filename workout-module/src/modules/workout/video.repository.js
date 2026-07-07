const prisma = require('../../config/prisma');

const create = (data) => prisma.workoutVideo.create({ data });

const findById = (id) => prisma.workoutVideo.findUnique({ where: { id } });

const findByExercise = (exerciseId) =>
  prisma.workoutVideo.findMany({ where: { exerciseId }, orderBy: { createdAt: 'desc' } });

const findByPlan = (workoutPlanId) =>
  prisma.workoutVideo.findMany({ where: { workoutPlanId }, orderBy: { createdAt: 'desc' } });

const update = (id, data) => prisma.workoutVideo.update({ where: { id }, data });

const remove = (id) => prisma.workoutVideo.delete({ where: { id } });

module.exports = { create, findById, findByExercise, findByPlan, update, remove };
