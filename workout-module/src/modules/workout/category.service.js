const ApiError = require('../../utils/ApiError');
const categoryRepo = require('./category.repository');

const createCategory = async ({ gymId, name, description }) => {
  const existing = await categoryRepo.findByNameAndGym(name, gymId);
  if (existing) {
    throw new ApiError(409, `Category "${name}" already exists for this gym`);
  }
  return categoryRepo.create({ gymId, name, description });
};

const listCategories = async ({ gymId, isActive, search, page = 1, limit = 20 }) => {
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    categoryRepo.findMany({ gymId, isActive, search, skip, take: limit }),
    categoryRepo.count({ gymId, isActive, search }),
  ]);
  return {
    items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

const getCategory = async (id, gymId) => {
  const category = await categoryRepo.findById(id, gymId);
  if (!category) throw new ApiError(404, 'Workout category not found');
  return category;
};

const updateCategory = async (id, gymId, data) => {
  const category = await getCategory(id, gymId);
  if (category.gymId === null) {
    throw new ApiError(403, 'Global categories cannot be modified by gym staff');
  }
  if (data.name && data.name !== category.name) {
    const existing = await categoryRepo.findByNameAndGym(data.name, gymId);
    if (existing) throw new ApiError(409, `Category "${data.name}" already exists`);
  }
  return categoryRepo.update(id, data);
};

const deleteCategory = async (id, gymId) => {
  const category = await getCategory(id, gymId);
  if (category.gymId === null) {
    throw new ApiError(403, 'Global categories cannot be deleted by gym staff');
  }
  const exerciseCount = await categoryRepo.countExercisesInCategory(id);
  if (exerciseCount > 0) {
    throw new ApiError(
      400,
      `Cannot delete category with ${exerciseCount} exercise(s) attached. Reassign or remove them first.`
    );
  }
  return categoryRepo.remove(id);
};

module.exports = { createCategory, listCategories, getCategory, updateCategory, deleteCategory };
