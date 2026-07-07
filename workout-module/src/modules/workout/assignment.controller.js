const asyncHandler = require('../../utils/asyncHandler');
const assignmentService = require('./assignment.service');

const assignWorkout = asyncHandler(async (req, res) => {
  const assignment = await assignmentService.assignWorkout({
    gymId: req.user.gymId,
    assignedBy: req.user.id,
    memberId: req.body.memberId,
    workoutPlanId: req.body.workoutPlanId,
    startDate: req.body.startDate,
    endDate: req.body.endDate,
  });
  res.status(201).json({ success: true, message: 'Workout assigned', data: assignment });
});

const listAssignments = asyncHandler(async (req, res) => {
  const { memberId, workoutPlanId, status, page, limit } = req.query;
  const result = await assignmentService.listAssignments({
    gymId: req.user.gymId,
    memberId,
    workoutPlanId,
    status,
    page: page ? Number(page) : 1,
    limit: limit ? Number(limit) : 20,
  });
  res.status(200).json({ success: true, data: result.items, pagination: result.pagination });
});

const getAssignment = asyncHandler(async (req, res) => {
  const assignment = await assignmentService.getAssignment(req.params.id, req.user.gymId);
  res.status(200).json({ success: true, data: assignment });
});

const updateStatus = asyncHandler(async (req, res) => {
  const assignment = await assignmentService.updateStatus(
    req.params.id,
    req.user.gymId,
    req.body.status,
    req.body.progressPercent
  );
  res.status(200).json({ success: true, message: 'Assignment status updated', data: assignment });
});

const reschedule = asyncHandler(async (req, res) => {
  const assignment = await assignmentService.reschedule(req.params.id, req.user.gymId, req.body);
  res.status(200).json({ success: true, message: 'Assignment rescheduled', data: assignment });
});

const cancelAssignment = asyncHandler(async (req, res) => {
  const assignment = await assignmentService.cancelAssignment(req.params.id, req.user.gymId);
  res.status(200).json({ success: true, message: 'Assignment cancelled', data: assignment });
});

module.exports = { assignWorkout, listAssignments, getAssignment, updateStatus, reschedule, cancelAssignment };
