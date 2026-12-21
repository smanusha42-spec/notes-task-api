import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { createNoteRules, updateNoteRules, noteIdRules, listNotesRules } from '../middleware/noteValidators.js';
import { createNote, getNotes, getNoteById, updateNote, deleteNote } from '../controllers/noteController.js';
//
const router = Router();

router.route('/')
  .post(createNoteRules, validate, createNote)
  .get(listNotesRules, validate, getNotes);

router.route('/:id')
  .get(noteIdRules, validate, getNoteById)
  .patch(updateNoteRules, validate, updateNote)
  .delete(noteIdRules, validate, deleteNote);

export default router;
