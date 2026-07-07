const ApiError = require('../../utils/ApiError');
const exerciseRepo = require('./exercise.repository');
const categoryService = require('./category.service');

const createExercise = async ({ gymId, createdBy, payload }) => {
  await categoryService.getCategory(payload.categoryId, gymId); // throws 404 if not visible to this gym
  return exerciseRepo.create({
    gymId,
    createdBy,
    name: payload.name,
    description: payload.description,
    instructions: payload.instructions,
    categoryId: payload.categoryId,
    muscleGroups: payload.muscleGroups || [],
    equipment: payload.equipment || [],
    difficulty: payload.difficulty,
    caloriesPerMinute: payload.caloriesPerMinute,
    thumbnailUrl: payload.thumbnailUrl,
  });
};

const listExercises = async ({ gymId, categoryId, difficulty, muscleGroup, search, isActive, page = 1, limit = 20 }) => {
  const skip = (page - 1) * limit;
  const filters = { gymId, categoryId, difficulty, muscleGroup, search, isActive };
  const [items, total] = await Promise.all([
    exerciseRepo.findMany({ ...filters, skip, take: limit }),
    exerciseRepo.count(filters),
  ]);
  return { items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
};

const getExercise = async (id, gymId) => {
  const exercise = await exerciseRepo.findById(id, gymId);
  if (!exercise) throw new ApiError(404, 'Exercise not found');
  return exercise;
};

const updateExercise = async (id, gymId, payload) => {
  const exercise = await getExercise(id, gymId);
  if (exercise.gymId === null) throw new ApiError(403, 'Global exercises cannot be modified by gym staff');
  if (payload.categoryId) await categoryService.getCategory(payload.categoryId, gymId);
  return exerciseRepo.update(id, payload);
};

const deleteExercise = async (id, gymId) => {
  const exercise = await getExercise(id, gymId);
  if (exercise.gymId === null) throw new ApiError(403, 'Global exercises cannot be deleted by gym staff');
  const usageCount = await exerciseRepo.countPlanUsages(id);
  if (usageCount > 0) {
    throw new ApiError(
      400,
      `Cannot delete exercise used in ${usageCount} workout plan(s). Remove it from those plans first.`
    );
  }
  return exerciseRepo.remove(id);
};

module.exports = { createExercise, listExercises, getExercise, updateExercise, deleteExercise };
