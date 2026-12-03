import { Router } from 'express';
import {
  scheduleInterview,
  getMyInterviews,
  updateInterview,
} from '../controllers/interview.controller.js';
import { verifyJWT } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import { validateObjectIds, validateRequest } from '../middlewares/validate.middleware.js';
import {
  scheduleInterviewValidator,
  updateInterviewValidator,
} from '../validators/interview.validator.js';

const router = Router();

router.use(verifyJWT);

router.post(
  '/',
  authorizeRoles('recruiter'),
  scheduleInterviewValidator,
  validateRequest,
  scheduleInterview
);
router.get('/my', authorizeRoles('candidate', 'recruiter'), getMyInterviews);
router.patch(
  '/:id',
  authorizeRoles('recruiter'),
  validateObjectIds('id'),
  updateInterviewValidator,
  validateRequest,
  updateInterview
);

export default router;
