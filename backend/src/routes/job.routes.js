import { Router } from 'express';
import {
  createJob,
  getJobs,
  getMyRecruiterJobs,
  getJobById,
  updateJob,
  deleteJob,
} from '../controllers/job.controller.js';
import { verifyJWT, optionalJWT } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import { validateObjectIds, validateRequest } from '../middlewares/validate.middleware.js';
import { createJobValidator, updateJobValidator } from '../validators/job.validator.js';

const router = Router();

router.post(
  '/',
  verifyJWT,
  authorizeRoles('recruiter'),
  createJobValidator,
  validateRequest,
  createJob
);
router.get('/', optionalJWT, getJobs);
router.get('/recruiter/my', verifyJWT, authorizeRoles('recruiter'), getMyRecruiterJobs);
router.get('/:id', optionalJWT, validateObjectIds('id'), getJobById);
router.put(
  '/:id',
  verifyJWT,
  authorizeRoles('recruiter'),
  validateObjectIds('id'),
  updateJobValidator,
  validateRequest,
  updateJob
);
router.delete(
  '/:id',
  verifyJWT,
  authorizeRoles('recruiter', 'admin'),
  validateObjectIds('id'),
  deleteJob
);

export default router;
