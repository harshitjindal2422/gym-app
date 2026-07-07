const ApiError = require('../../utils/ApiError');
const noteRepo = require('./note.repository');
const assignmentService = require('./assignment.service');

const addNote = async ({ gymId, trainerId, assignedWorkoutId, note, isPrivate }) => {
  await assignmentService.getAssignment(assignedWorkoutId, gymId); // ensures it exists & belongs to this gym
  return noteRepo.create({ assignedWorkoutId, trainerId, note, isPrivate: !!isPrivate });
};

const listNotes = async ({ gymId, assignedWorkoutId, requesterRole }) => {
  await assignmentService.getAssignment(assignedWorkoutId, gymId);
  const includePrivate = requesterRole !== 'MEMBER';
  return noteRepo.findByAssignment(assignedWorkoutId, includePrivate);
};

const updateNote = async (id, trainerId, data) => {
  const note = await noteRepo.findById(id);
  if (!note) throw new ApiError(404, 'Trainer note not found');
  if (note.trainerId !== trainerId) {
    throw new ApiError(403, 'You can only edit your own notes');
  }
  return noteRepo.update(id, data);
};

const deleteNote = async (id, trainerId, requesterRole) => {
  const note = await noteRepo.findById(id);
  if (!note) throw new ApiError(404, 'Trainer note not found');
  const isOwner = note.trainerId === trainerId;
  const isManagement = ['GYM_OWNER', 'GYM_MANAGER'].includes(requesterRole);
  if (!isOwner && !isManagement) {
    throw new ApiError(403, 'You can only delete your own notes');
  }
  return noteRepo.remove(id);
};

module.exports = { addNote, listNotes, updateNote, deleteNote };
