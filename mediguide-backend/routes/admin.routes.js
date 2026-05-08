import { Router } from 'express';
import { getAnalytics } from '../controllers/admin.controller.js';
import { authenticate, authorizeRoles } from '../middleware/authenticate.js';

const router = Router();

router.get('/analytics', authenticate, authorizeRoles('admin'), getAnalytics);

export default router;
