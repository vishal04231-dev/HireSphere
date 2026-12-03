import { body } from 'express-validator';

export const updateProfileValidator = [
  body('name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 chars'),
  body('headline').optional().trim().isLength({ max: 160 }),
  body('phone').optional().trim().isLength({ max: 30 }),
  body('location').optional().trim().isLength({ max: 120 }),
  body('bio').optional().trim().isLength({ max: 2000 }),
  body('skills').optional().isArray().withMessage('Skills must be an array'),
  body('experience').optional().isArray().withMessage('Experience must be an array'),
  body('education').optional().isArray().withMessage('Education must be an array'),
  body('certifications').optional().isArray().withMessage('Certifications must be an array'),
  body('projects').optional().isArray().withMessage('Projects must be an array'),
  body('socialLinks').optional().isObject().withMessage('Social links must be an object'),
];
