import { Router } from 'express';
import {
  getAdminAnalytics,
  getAdminCompanies,
  verifyCompany,
  getAdminUsers,
  toggleUserStatus,
  getAdminReports,
  resolveReport,
} from '../controllers/admin.controller.js';
import { verifyJWT } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import { validateObjectIds, validateRequest } from '../middlewares/validate.middleware.js';
import {
  verifyCompanyValidator,
  toggleUserStatusValidator,
  resolveReportValidator,
} from '../validators/moderation.validator.js';

const router = Router();

router.use(verifyJWT, authorizeRoles('admin'));

router.get('/analytics', getAdminAnalytics);
router.get('/companies', getAdminCompanies);
router.patch(
  '/companies/:id/verify',
  validateObjectIds('id'),
  verifyCompanyValidator,
  validateRequest,
  verifyCompany
);
router.get('/users', getAdminUsers);
router.patch(
  '/users/:id/status',
  validateObjectIds('id'),
  toggleUserStatusValidator,
  validateRequest,
  toggleUserStatus
);
router.get('/reports', getAdminReports);
router.patch(
  '/reports/:id',
  validateObjectIds('id'),
  resolveReportValidator,
  validateRequest,
  resolveReport
);

export default router;
