import { body, param } from 'express-validator';

export const registerValidator = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ min: 2, max: 100 }),
  body('email').trim().isEmail().withMessage('Valid email is required').toLowerCase(),
  body('password')
    .isString()
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('role')
    .optional()
    .isIn(['candidate', 'recruiter'])
    .withMessage('Role must be candidate or recruiter'),
];

export const loginValidator = [
  body('email').trim().isEmail().withMessage('Valid email is required').toLowerCase(),
  body('password').notEmpty().withMessage('Password is required'),
];

export const forgotPasswordValidator = [
  body('email').trim().isEmail().withMessage('Valid email is required').toLowerCase(),
];

export const resetPasswordValidator = [
  param('token').trim().notEmpty().withMessage('Reset token is required'),
  body('password')
    .isString()
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters'),
];
