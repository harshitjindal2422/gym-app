const asyncHandler = require('../../utils/asyncHandler');
const ApiError = require('../../utils/ApiError');
const videoService = require('./video.service');

const addVideo = asyncHandler(async (req, res) => {
  const video = await videoService.addVideo({
    uploadedBy: req.user.id,
    exerciseId: req.body.exerciseId,
    workoutPlanId: req.body.workoutPlanId,
    title: req.body.title,
    description: req.body.description,
    source: req.body.source,
    url: req.body.url,
    file: req.file,
  });
  res.status(201).json({ success: true, message: 'Video added', data: video });
});

const listVideos = asyncHandler(async (req, res) => {
  const { exerciseId, workoutPlanId } = req.query;
  if (!exerciseId && !workoutPlanId) {
    throw new ApiError(400, 'exerciseId or workoutPlanId query param is required');
  }
  const videos = exerciseId
    ? await videoService.listVideosForExercise(exerciseId)
    : await videoService.listVideosForPlan(workoutPlanId);
  res.status(200).json({ success: true, data: videos });
});

const deleteVideo = asyncHandler(async (req, res) => {
  await videoService.deleteVideoById(req.params.id);
  res.status(200).json({ success: true, message: 'Video deleted' });
});

module.exports = { addVideo, listVideos, deleteVideo };
