import { Router } from 'express';
import { createReport } from '../controllers/report.controller.js';
import { verifyJWT } from '../middlewares/auth.middleware.js';
import { validateRequest } from '../middlewares/validate.middleware.js';
import { createReportValidator } from '../validators/moderation.validator.js';

const router = Router();

router.post('/', verifyJWT, createReportValidator, validateRequest, createReport);

export default router;
