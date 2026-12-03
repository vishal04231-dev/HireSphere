import { body } from 'express-validator';
import { APPLICATION_STATUSES } from '../models/Application.model.js';

export const applyValidator = [
  body('jobId').isMongoId().withMessage('Valid jobId is required'),
  body('coverNote').optional().trim().isLength({ max: 2000 }),
  body('useSavedResume').optional(),
];

export const updateApplicationStatusValidator = [
  body('status')
    .isIn(APPLICATION_STATUSES)
    .withMessage(`Status must be one of: ${APPLICATION_STATUSES.join(', ')}`),
  body('note').optional().trim().isLength({ max: 500 }),
];

export const addRecruiterNoteValidator = [
  body('note').trim().notEmpty().withMessage('Note text is required').isLength({ max: 2000 }),
];
