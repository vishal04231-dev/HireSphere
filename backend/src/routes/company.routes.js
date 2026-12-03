import { Router } from 'express';
import {
  createCompany,
  getMyCompany,
  updateCompany,
  getPublicCompany,
} from '../controllers/company.controller.js';
import { verifyJWT } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import { uploadImage } from '../middlewares/multer.middleware.js';
import { validateObjectIds, validateRequest } from '../middlewares/validate.middleware.js';
import { companyValidator, updateCompanyValidator } from '../validators/company.validator.js';

const router = Router();

router.post(
  '/',
  verifyJWT,
  authorizeRoles('recruiter'),
  uploadImage.single('logo'),
  companyValidator,
  validateRequest,
  createCompany
);
router.get('/my', verifyJWT, authorizeRoles('recruiter'), getMyCompany);
router.put(
  '/:id',
  verifyJWT,
  authorizeRoles('recruiter'),
  validateObjectIds('id'),
  uploadImage.single('logo'),
  updateCompanyValidator,
  validateRequest,
  updateCompany
);
router.get('/:id', validateObjectIds('id'), getPublicCompany);

export default router;
