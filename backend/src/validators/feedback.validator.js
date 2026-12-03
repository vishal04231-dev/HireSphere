import { body } from 'express-validator';

export const submitFeedbackValidator = [
  body('interviewId').isMongoId().withMessage('Valid interviewId is required'),
  body('scores').isObject().withMessage('Scores object is required'),
  body('scores.technicalKnowledge').isFloat({ min: 0, max: 30 }).withMessage('Technical Knowledge must be 0–30'),
  body('scores.problemSolving').isFloat({ min: 0, max: 25 }).withMessage('Problem Solving must be 0–25'),
  body('scores.communication').isFloat({ min: 0, max: 20 }).withMessage('Communication must be 0–20'),
  body('scores.practicalSkills').isFloat({ min: 0, max: 15 }).withMessage('Practical Skills must be 0–15'),
  body('scores.confidenceAndApproach')
    .isFloat({ min: 0, max: 10 })
    .withMessage('Confidence & Approach must be 0–10'),
  body('recommendation')
    .isIn(['Strong Hire', 'Hire', 'Hold', 'No Hire'])
    .withMessage('Recommendation must be Strong Hire, Hire, Hold, or No Hire'),
  body('remarks').optional().trim().isLength({ max: 3000 }),
];
