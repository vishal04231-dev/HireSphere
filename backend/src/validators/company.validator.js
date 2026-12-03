import { body } from 'express-validator';

export const companyValidator = [
  body('name').trim().notEmpty().withMessage('Company name is required').isLength({ max: 150 }),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Company description is required')
    .isLength({ max: 3000 }),
  body('industry').trim().notEmpty().withMessage('Industry is required').isLength({ max: 100 }),
  body('location').trim().notEmpty().withMessage('Location is required').isLength({ max: 150 }),
  body('website').optional({ checkFalsy: true }).trim().isURL().withMessage('Website must be a valid URL'),
];

export const updateCompanyValidator = [
  body('name').optional().trim().notEmpty().isLength({ max: 150 }),
  body('description').optional().trim().notEmpty().isLength({ max: 3000 }),
  body('industry').optional().trim().notEmpty().isLength({ max: 100 }),
  body('location').optional().trim().notEmpty().isLength({ max: 150 }),
  body('website').optional({ checkFalsy: true }).trim().isURL().withMessage('Website must be a valid URL'),
];
