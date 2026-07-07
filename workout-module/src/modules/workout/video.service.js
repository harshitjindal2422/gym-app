const ApiError = require('../../utils/ApiError');
const videoRepo = require('./video.repository');
const { uploadVideo, deleteVideo } = require('../../utils/cloudinary');
const { VIDEO_SOURCE } = require('../../constants/workout.constants');

/**
 * Adds a video linked to an Exercise or a WorkoutPlan.
 * source = UPLOAD           -> expects a multipart file (req.file), uploaded to Cloudinary
 * source = YOUTUBE/VIMEO/EXTERNAL -> expects a plain `url` in the body
 */
const addVideo = async ({ uploadedBy, exerciseId, workoutPlanId, title, description, source, url, file }) => {
  if (!exerciseId && !workoutPlanId) {
    throw new ApiError(400, 'A video must be linked to either an exercise or a workout plan');
  }
  if (!Object.values(VIDEO_SOURCE).includes(source)) {
    throw new ApiError(400, `Invalid video source: ${source}`);
  }

  let videoData = { exerciseId, workoutPlanId, title, description, uploadedBy, source };

  if (source === VIDEO_SOURCE.UPLOAD) {
    if (!file) throw new ApiError(400, 'A video file is required when source is UPLOAD');
    const result = await uploadVideo(file.path);
    videoData = {
      ...videoData,
      url: result.url,
      cloudinaryPublicId: result.publicId,
      durationSeconds: result.duration ? Math.round(result.duration) : undefined,
      thumbnailUrl: result.thumbnailUrl,
    };
  } else {
    if (!url) throw new ApiError(400, `A URL is required when source is ${source}`);
    videoData.url = url;
  }

  return videoRepo.create(videoData);
};

const listVideosForExercise = (exerciseId) => videoRepo.findByExercise(exerciseId);
const listVideosForPlan = (workoutPlanId) => videoRepo.findByPlan(workoutPlanId);

const deleteVideoById = async (id) => {
  const video = await videoRepo.findById(id);
  if (!video) throw new ApiError(404, 'Video not found');
  if (video.source === VIDEO_SOURCE.UPLOAD && video.cloudinaryPublicId) {
    await deleteVideo(video.cloudinaryPublicId);
  }
  return videoRepo.remove(id);
};

module.exports = { addVideo, listVideosForExercise, listVideosForPlan, deleteVideoById };
