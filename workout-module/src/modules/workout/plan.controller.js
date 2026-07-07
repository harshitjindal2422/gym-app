const asyncHandler = require('../../utils/asyncHandler');
const planService = require('./plan.service');

const createPlan = asyncHandler(async (req, res) => {
  const plan = await planService.createPlan({
    gymId: req.user.gymId,
    createdBy: req.user.id,
    payload: req.body,
  });
  res.status(201).json({ success: true, message: 'Workout plan created', data: plan });
});

const listPlans = asyncHandler(async (req, res) => {
  const { status, goal, difficulty, isTemplate, search, page, limit } = req.query;
  const result = await planService.listPlans({
    gymId: req.user.gymId,
    status,
    goal,
    difficulty,
    isTemplate: isTemplate === undefined ? undefined : isTemplate === 'true',
    search,
    page: page ? Number(page) : 1,
    limit: limit ? Number(limit) : 20,
  });
  res.status(200).json({ success: true, data: result.items, pagination: result.pagination });
});

const getPlan = asyncHandler(async (req, res) => {
  const plan = await planService.getPlan(req.params.id, req.user.gymId);
  res.status(200).json({ success: true, data: plan });
});

const updatePlan = asyncHandler(async (req, res) => {
  const plan = await planService.updatePlan(req.params.id, req.user.gymId, req.body);
  res.status(200).json({ success: true, message: 'Workout plan updated', data: plan });
});

const changeStatus = asyncHandler(async (req, res) => {
  const plan = await planService.changeStatus(req.params.id, req.user.gymId, req.body.status);
  res.status(200).json({ success: true, message: 'Workout plan status updated', data: plan });
});

const deletePlan = asyncHandler(async (req, res) => {
  await planService.deletePlan(req.params.id, req.user.gymId);
  res.status(200).json({ success: true, message: 'Workout plan deleted' });
});

module.exports = { createPlan, listPlans, getPlan, updatePlan, changeStatus, deletePlan };
