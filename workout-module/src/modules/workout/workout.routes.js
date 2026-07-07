const express = require('express');
const { authenticate } = require('../../middlewares/auth.middleware');
const { authorize } = require('../../middlewares/rbac.middleware');
const { validate } = require('../../middlewares/validate.middleware');
const { upload } = require('../../middlewares/upload.middleware');
const { ROLES, ROLE_GROUPS } = require('../../constants/roles');
const { WORKOUT_AUTHOR_ROLES, WORKOUT_ASSIGNER_ROLES } = require('../../constants/workout.constants');

const categoryController = require('./category.controller');
const exerciseController = require('./exercise.controller');
const planController = require('./plan.controller');
const assignmentController = require('./assignment.controller');
const noteController = require('./note.controller');
const videoController = require('./video.controller');
const historyController = require('./history.controller');

const v = require('./workout.validators');

const router = express.Router();

router.use(authenticate);

/* ============================== Categories ============================== */
router
  .route('/categories')
  .get(authorize(...ROLE_GROUPS.ALL_AUTHENTICATED), categoryController.listCategories)
  .post(authorize(...WORKOUT_AUTHOR_ROLES), validate(v.createCategorySchema), categoryController.createCategory);

router
  .route('/categories/:id')
  .get(authorize(...ROLE_GROUPS.ALL_AUTHENTICATED), categoryController.getCategory)
  .patch(authorize(...WORKOUT_AUTHOR_ROLES), validate(v.updateCategorySchema), categoryController.updateCategory)
  .delete(authorize(...WORKOUT_AUTHOR_ROLES), categoryController.deleteCategory);

/* =============================== Exercises ================================ */
router
  .route('/exercises')
  .get(authorize(...ROLE_GROUPS.ALL_AUTHENTICATED), exerciseController.listExercises)
  .post(authorize(...WORKOUT_AUTHOR_ROLES), validate(v.createExerciseSchema), exerciseController.createExercise);

router
  .route('/exercises/:id')
  .get(authorize(...ROLE_GROUPS.ALL_AUTHENTICATED), exerciseController.getExercise)
  .patch(authorize(...WORKOUT_AUTHOR_ROLES), validate(v.updateExerciseSchema), exerciseController.updateExercise)
  .delete(authorize(...WORKOUT_AUTHOR_ROLES), exerciseController.deleteExercise);

/* ================================= Plans ================================== */
router
  .route('/plans')
  .get(authorize(...ROLE_GROUPS.ALL_AUTHENTICATED), planController.listPlans)
  .post(authorize(...WORKOUT_AUTHOR_ROLES), validate(v.createPlanSchema), planController.createPlan);

router
  .route('/plans/:id')
  .get(authorize(...ROLE_GROUPS.ALL_AUTHENTICATED), planController.getPlan)
  .patch(authorize(...WORKOUT_AUTHOR_ROLES), validate(v.updatePlanSchema), planController.updatePlan)
  .delete(authorize(...WORKOUT_AUTHOR_ROLES), planController.deletePlan);

router
  .route('/plans/:id/status')
  .patch(authorize(...WORKOUT_AUTHOR_ROLES), validate(v.changePlanStatusSchema), planController.changeStatus);

/* =============================== Assignments =============================== */
router
  .route('/assignments')
  .get(authorize(...ROLE_GROUPS.ALL_AUTHENTICATED), assignmentController.listAssignments)
  .post(authorize(...WORKOUT_ASSIGNER_ROLES), validate(v.assignWorkoutSchema), assignmentController.assignWorkout);

router.route('/assignments/:id').get(authorize(...ROLE_GROUPS.ALL_AUTHENTICATED), assignmentController.getAssignment);

router
  .route('/assignments/:id/status')
  .patch(
    authorize(...ROLE_GROUPS.ALL_AUTHENTICATED), // members can update their own progress/status too
    validate(v.updateAssignmentStatusSchema),
    assignmentController.updateStatus
  );

router
  .route('/assignments/:id/reschedule')
  .patch(authorize(...WORKOUT_ASSIGNER_ROLES), validate(v.rescheduleAssignmentSchema), assignmentController.reschedule);

router.route('/assignments/:id/cancel').patch(authorize(...WORKOUT_ASSIGNER_ROLES), assignmentController.cancelAssignment);

/* ============================== Trainer Notes ============================== */
router
  .route('/assignments/:assignedWorkoutId/notes')
  .get(authorize(...ROLE_GROUPS.ALL_AUTHENTICATED), noteController.listNotes)
  .post(authorize(...WORKOUT_ASSIGNER_ROLES), validate(v.addNoteSchema), noteController.addNote);

router
  .route('/notes/:noteId')
  .patch(authorize(...WORKOUT_ASSIGNER_ROLES), validate(v.updateNoteSchema), noteController.updateNote)
  .delete(authorize(...WORKOUT_ASSIGNER_ROLES), noteController.deleteNote);

/* ============================== Workout Videos ============================== */
router
  .route('/videos')
  .get(authorize(...ROLE_GROUPS.ALL_AUTHENTICATED), videoController.listVideos)
  .post(
    authorize(...WORKOUT_AUTHOR_ROLES),
    upload.single('video'), // only relevant when source = UPLOAD; harmless no-op otherwise
    validate(v.addVideoSchema),
    videoController.addVideo
  );

router.route('/videos/:id').delete(authorize(...WORKOUT_AUTHOR_ROLES), videoController.deleteVideo);

/* ============================== Workout History ============================== */
router
  .route('/assignments/:assignedWorkoutId/history')
  .get(authorize(...ROLE_GROUPS.ALL_AUTHENTICATED), historyController.getAssignmentHistory)
  .post(authorize(...ROLE_GROUPS.ALL_AUTHENTICATED), validate(v.logHistorySchema), historyController.logCompletion);

router.route('/members/:memberId/history').get(authorize(...ROLE_GROUPS.STAFF_LEVEL), historyController.getMemberHistory);

router.route('/history/me').get(authorize(ROLES.MEMBER), historyController.getMemberHistory);

module.exports = router;
