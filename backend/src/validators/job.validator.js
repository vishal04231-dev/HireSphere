import { body } from 'express-validator';

const JOB_TYPES = ['Full-Time', 'Part-Time', 'Internship', 'Contract', 'Remote'];
const EXP_LEVELS = ['Entry', 'Mid', 'Senior', 'Lead', 'Executive'];
const JOB_STATUSES = ['open', 'closed', 'expired'];

export const createJobValidator = [
  body('title').trim().notEmpty().withMessage('Job title is required').isLength({ max: 150 }),
  body('description').trim().notEmpty().withMessage('Job description is required'),
  body('responsibilities').optional().isArray(),
  body('jobType').isIn(JOB_TYPES).withMessage(`jobType must be one of: ${JOB_TYPES.join(', ')}`),
  body('experienceLevel')
    .isIn(EXP_LEVELS)
    .withMessage(`experienceLevel must be one of: ${EXP_LEVELS.join(', ')}`),
  body('location').trim().notEmpty().withMessage('Location is required').isLength({ max: 150 }),
  body('requiredSkills').optional().isArray(),
  body('deadline').isISO8601().withMessage('Valid ISO deadline date is required'),
  body('vacancyCount').optional().isInt({ min: 1 }).withMessage('vacancyCount must be >= 1'),
  body('salaryRange').optional().isObject(),
  body('salaryRange.min').optional().isNumeric({ no_symbols: false }),
  body('salaryRange.max').optional().isNumeric({ no_symbols: false }),
];

export const updateJobValidator = [
  body('title').optional().trim().notEmpty().isLength({ max: 150 }),
  body('description').optional().trim().notEmpty(),
  body('responsibilities').optional().isArray(),
  body('jobType').optional().isIn(JOB_TYPES),
  body('experienceLevel').optional().isIn(EXP_LEVELS),
  body('location').optional().trim().notEmpty().isLength({ max: 150 }),
  body('requiredSkills').optional().isArray(),
  body('deadline').optional().isISO8601(),
  body('vacancyCount').optional().isInt({ min: 1 }),
  body('status').optional().isIn(JOB_STATUSES),
];
