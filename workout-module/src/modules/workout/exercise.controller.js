const asyncHandler = require('../../utils/asyncHandler');
const exerciseService = require('./exercise.service');

const createExercise = asyncHandler(async (req, res) => {
  const exercise = await exerciseService.createExercise({
    gymId: req.user.gymId,
    createdBy: req.user.id,
    payload: req.body,
  });
  res.status(201).json({ success: true, message: 'Exercise created', data: exercise });
});

const listExercises = asyncHandler(async (req, res) => {
  const { categoryId, difficulty, muscleGroup, search, isActive, page, limit } = req.query;
  const result = await exerciseService.listExercises({
    gymId: req.user.gymId,
    categoryId,
    difficulty,
    muscleGroup,
    search,
    isActive: isActive === undefined ? undefined : isActive === 'true',
    page: page ? Number(page) : 1,
    limit: limit ? Number(limit) : 20,
  });
  res.status(200).json({ success: true, data: result.items, pagination: result.pagination });
});

const getExercise = asyncHandler(async (req, res) => {
  const exercise = await exerciseService.getExercise(req.params.id, req.user.gymId);
  res.status(200).json({ success: true, data: exercise });
});

const updateExercise = asyncHandler(async (req, res) => {
  const exercise = await exerciseService.updateExercise(req.params.id, req.user.gymId, req.body);
  res.status(200).json({ success: true, message: 'Exercise updated', data: exercise });
});

const deleteExercise = asyncHandler(async (req, res) => {
  await exerciseService.deleteExercise(req.params.id, req.user.gymId);
  res.status(200).json({ success: true, message: 'Exercise deleted' });
});

module.exports = { createExercise, listExercises, getExercise, updateExercise, deleteExercise };
