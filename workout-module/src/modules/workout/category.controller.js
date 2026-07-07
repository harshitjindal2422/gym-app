const asyncHandler = require('../../utils/asyncHandler');
const categoryService = require('./category.service');

const createCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.createCategory({
    gymId: req.user.gymId,
    name: req.body.name,
    description: req.body.description,
  });
  res.status(201).json({ success: true, message: 'Workout category created', data: category });
});

const listCategories = asyncHandler(async (req, res) => {
  const { isActive, search, page, limit } = req.query;
  const result = await categoryService.listCategories({
    gymId: req.user.gymId,
    isActive: isActive === undefined ? undefined : isActive === 'true',
    search,
    page: page ? Number(page) : 1,
    limit: limit ? Number(limit) : 20,
  });
  res.status(200).json({ success: true, data: result.items, pagination: result.pagination });
});

const getCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.getCategory(req.params.id, req.user.gymId);
  res.status(200).json({ success: true, data: category });
});

const updateCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.updateCategory(req.params.id, req.user.gymId, req.body);
  res.status(200).json({ success: true, message: 'Workout category updated', data: category });
});

const deleteCategory = asyncHandler(async (req, res) => {
  await categoryService.deleteCategory(req.params.id, req.user.gymId);
  res.status(200).json({ success: true, message: 'Workout category deleted' });
});

module.exports = { createCategory, listCategories, getCategory, updateCategory, deleteCategory };
