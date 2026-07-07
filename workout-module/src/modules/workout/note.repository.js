const prisma = require('../../config/prisma');

const create = (data) => prisma.trainerNote.create({ data });

const findById = (id) => prisma.trainerNote.findUnique({ where: { id } });

const findByAssignment = (assignedWorkoutId, includePrivate) =>
  prisma.trainerNote.findMany({
    where: { assignedWorkoutId, ...(includePrivate ? {} : { isPrivate: false }) },
    orderBy: { createdAt: 'desc' },
  });

const update = (id, data) => prisma.trainerNote.update({ where: { id }, data });

const remove = (id) => prisma.trainerNote.delete({ where: { id } });

module.exports = { create, findById, findByAssignment, update, remove };
