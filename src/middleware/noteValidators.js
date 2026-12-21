import { body, param, query } from 'express-validator';
import { STATUSES, PRIORITIES } from '../models/Note.js';
// This file defines validation rules for the notes API gtusing express-validator. It includes rules for creating, updating, and retrieving notes, as well as validating note IDs and query parameters for listing notes. The validation rules ensure that incoming requests meet the required criteria before being processed by the controllers.
export const SORT_FIELDS = ['createdAt', 'updatedAt', 'title', 'status', 'priority'];

const idRule = param('id').isMongoId().withMessage('Invalid note ID');

const fieldRules = (required) => {
  const title = body('title');
  return [
    (required ? title : title.optional())
      .isString().withMessage('Title must be a string').bail()
      .trim()
      .notEmpty().withMessage(required ? 'Title is required' : 'Title cannot be empty')
      .isLength({ max: 100 }).withMessage('Title cannot exceed 100 characters'),
    body('content')
      .optional()
      .isString().withMessage('Content must be a string')
      .isLength({ max: 2000 }).withMessage('Content cannot exceed 2000 characters'),
    body('status').optional().isIn(STATUSES).withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
    body('priority').optional().isIn(PRIORITIES).withMessage(`Priority must be one of: ${PRIORITIES.join(', ')}`)
  ];
};

export const createNoteRules = fieldRules(true);
export const updateNoteRules = [idRule, ...fieldRules(false)];
export const noteIdRules = [idRule];

export const listNotesRules = [
  query('status').optional().isIn(STATUSES).withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
  query('priority').optional().isIn(PRIORITIES).withMessage(`Priority must be one of: ${PRIORITIES.join(', ')}`),
  query('search').optional().isString().withMessage('Search must be a string').isLength({ max: 100 }),
  query('sort')
    .optional()
    .custom((value) => {
      const fields = String(value).split(',').map((f) => f.trim().replace(/^-/, ''));
      return fields.every((f) => SORT_FIELDS.includes(f));
    })
    .withMessage(`Sort must use only: ${SORT_FIELDS.join(', ')} (prefix with - for descending)`),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be an integer between 1 and 100')
];
