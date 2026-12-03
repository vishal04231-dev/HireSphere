import { body } from 'express-validator';

export const createReportValidator = [
  body('targetType').isIn(['Job', 'User']).withMessage('targetType must be Job or User'),
  body('targetId').isMongoId().withMessage('Valid targetId is required'),
  body('reason').trim().notEmpty().withMessage('Reason is required').isLength({ max: 1000 }),
];

export const verifyCompanyValidator = [
  body('verificationStatus')
    .isIn(['approved', 'rejected'])
    .withMessage('verificationStatus must be approved or rejected'),
  body('rejectionReason')
    .if(body('verificationStatus').equals('rejected'))
    .trim()
    .notEmpty()
    .withMessage('Rejection reason is required when rejecting a company')
    .isLength({ max: 500 }),
];

export const toggleUserStatusValidator = [
  body('isActive').isBoolean().withMessage('isActive boolean is required'),
];

export const resolveReportValidator = [
  body('status').isIn(['resolved', 'dismissed']).withMessage('Status must be resolved or dismissed'),
  body('resolutionNote').optional().trim().isLength({ max: 500 }),
];
