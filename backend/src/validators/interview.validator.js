import { body } from 'express-validator';

export const scheduleInterviewValidator = [
  body('applicationId').isMongoId().withMessage('Valid applicationId is required'),
  body('roundNumber').optional().isInt({ min: 1 }).withMessage('roundNumber must be >= 1'),
  body('roundTitle').trim().notEmpty().withMessage('roundTitle is required').isLength({ max: 120 }),
  body('scheduledAt').isISO8601().withMessage('Valid scheduledAt date/time is required'),
  body('durationMinutes').optional().isInt({ min: 15, max: 480 }),
  body('interviewType').isIn(['Video', 'In-Person', 'Phone']).withMessage('Invalid interviewType'),
  body('meetingLinkOrLocation')
    .trim()
    .notEmpty()
    .withMessage('Meeting link or location is required')
    .isLength({ max: 500 }),
];

export const updateInterviewValidator = [
  body('scheduledAt').optional().isISO8601(),
  body('durationMinutes').optional().isInt({ min: 15, max: 480 }),
  body('interviewType').optional().isIn(['Video', 'In-Person', 'Phone']),
  body('meetingLinkOrLocation').optional().trim().notEmpty().isLength({ max: 500 }),
  body('status').optional().isIn(['Scheduled', 'Rescheduled', 'Completed', 'Cancelled']),
  body('roundTitle').optional().trim().notEmpty().isLength({ max: 120 }),
];
