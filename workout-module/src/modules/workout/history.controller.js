const asyncHandler = require('../../utils/asyncHandler');
const historyService = require('./history.service');

const logCompletion = asyncHandler(async (req, res) => {
  const entry = await historyService.logCompletion({
    gymId: req.user.gymId,
    memberId: req.user.role === 'MEMBER' ? req.user.id : req.body.memberId,
    assignedWorkoutId: req.params.assignedWorkoutId,
    dayNumber: req.body.dayNumber,
    durationMinutes: req.body.durationMinutes,
    caloriesBurned: req.body.caloriesBurned,
    exercisesDone: req.body.exercisesDone,
    rating: req.body.rating,
    feedback: req.body.feedback,
  });
  res.status(201).json({ success: true, message: 'Workout logged', data: entry });
});

const getAssignmentHistory = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const history = await historyService.getAssignmentHistory(req.params.assignedWorkoutId, req.user.gymId, {
    page: page ? Number(page) : 1,
    limit: limit ? Number(limit) : 20,
  });
  res.status(200).json({ success: true, data: history });
});

const getMemberHistory = asyncHandler(async (req, res) => {
  const { from, to, page, limit } = req.query;
  const memberId = req.user.role === 'MEMBER' ? req.user.id : req.params.memberId;
  const result = await historyService.getMemberHistory({
    memberId,
    gymId: req.user.gymId,
    from,
    to,
    page: page ? Number(page) : 1,
    limit: limit ? Number(limit) : 20,
  });
  res.status(200).json({ success: true, data: result.items, pagination: result.pagination, stats: result.stats });
});

module.exports = { logCompletion, getAssignmentHistory, getMemberHistory };
