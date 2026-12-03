import { Router } from 'express';
import {
  getCandidateProfile,
  updateCandidateProfile,
  uploadCandidateResume,
  toggleSavedJob,
  getSavedJobs,
} from '../controllers/candidate.controller.js';
import { verifyJWT } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import { uploadResume } from '../middlewares/multer.middleware.js';
import { validateObjectIds, validateRequest } from '../middlewares/validate.middleware.js';
import { updateProfileValidator } from '../validators/candidate.validator.js';

const router = Router();

router.use(verifyJWT, authorizeRoles('candidate'));

router.get('/profile', getCandidateProfile);
router.put('/profile', updateProfileValidator, validateRequest, updateCandidateProfile);
router.post('/resume', uploadResume.single('resume'), uploadCandidateResume);
router.post('/saved-jobs/:jobId', validateObjectIds('jobId'), toggleSavedJob);
router.get('/saved-jobs', getSavedJobs);

export default router;
