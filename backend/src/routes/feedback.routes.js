import { Router } from 'express';
import { submitFeedback, getFeedbackByApplication } from '../controllers/feedback.controller.js';
import { verifyJWT } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import { validateObjectIds, validateRequest } from '../middlewares/validate.middleware.js';
import { submitFeedbackValidator } from '../validators/feedback.validator.js';

const router = Router();

router.use(verifyJWT, authorizeRoles('recruiter'));

router.post('/', submitFeedbackValidator, validateRequest, submitFeedback);
router.get('/application/:appId', validateObjectIds('appId'), getFeedbackByApplication);

export default router;
