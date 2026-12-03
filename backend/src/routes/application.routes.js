import { Router } from 'express';
import {
  applyToJob,
  getMyApplications,
  getJobApplications,
  updateApplicationStatus,
  addRecruiterNote,
  downloadOfferLetter,
} from '../controllers/application.controller.js';
import { verifyJWT } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import { uploadResume } from '../middlewares/multer.middleware.js';
import { validateObjectIds, validateRequest } from '../middlewares/validate.middleware.js';
import {
  applyValidator,
  updateApplicationStatusValidator,
  addRecruiterNoteValidator,
} from '../validators/application.validator.js';

const router = Router();

router.use(verifyJWT);

router.post(
  '/',
  authorizeRoles('candidate'),
  uploadResume.single('resume'),
  applyValidator,
  validateRequest,
  applyToJob
);
router.get('/my', authorizeRoles('candidate'), getMyApplications);
router.get(
  '/job/:jobId',
  authorizeRoles('recruiter'),
  validateObjectIds('jobId'),
  getJobApplications
);
router.patch(
  '/:id/status',
  authorizeRoles('recruiter'),
  validateObjectIds('id'),
  updateApplicationStatusValidator,
  validateRequest,
  updateApplicationStatus
);
router.post(
  '/:id/notes',
  authorizeRoles('recruiter'),
  validateObjectIds('id'),
  addRecruiterNoteValidator,
  validateRequest,
  addRecruiterNote
);
router.get(
  '/:id/offer-letter',
  authorizeRoles('candidate', 'recruiter'),
  validateObjectIds('id'),
  downloadOfferLetter
);

export default router;
