const asyncHandler = require('../../utils/asyncHandler');
const noteService = require('./note.service');

const addNote = asyncHandler(async (req, res) => {
  const note = await noteService.addNote({
    gymId: req.user.gymId,
    trainerId: req.user.id,
    assignedWorkoutId: req.params.assignedWorkoutId,
    note: req.body.note,
    isPrivate: req.body.isPrivate,
  });
  res.status(201).json({ success: true, message: 'Trainer note added', data: note });
});

const listNotes = asyncHandler(async (req, res) => {
  const notes = await noteService.listNotes({
    gymId: req.user.gymId,
    assignedWorkoutId: req.params.assignedWorkoutId,
    requesterRole: req.user.role,
  });
  res.status(200).json({ success: true, data: notes });
});

const updateNote = asyncHandler(async (req, res) => {
  const note = await noteService.updateNote(req.params.noteId, req.user.id, req.body);
  res.status(200).json({ success: true, message: 'Trainer note updated', data: note });
});

const deleteNote = asyncHandler(async (req, res) => {
  await noteService.deleteNote(req.params.noteId, req.user.id, req.user.role);
  res.status(200).json({ success: true, message: 'Trainer note deleted' });
});

module.exports = { addNote, listNotes, updateNote, deleteNote };
