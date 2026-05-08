import { Router } from 'express';
import {
  getMe,
  login,
  refreshToken,
  register,
  updateHealthProfile,
  verifyEmail,
} from '../controllers/auth.controller.js';
import { authenticate, authorizeRoles } from '../middleware/authenticate.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refreshToken);
router.get('/verify-email/:token', verifyEmail);
router.get('/me', authenticate, getMe);
router.patch(
  '/profile',
  authenticate,
  authorizeRoles('patient', 'caregiver', 'admin'),
  updateHealthProfile,
);

export default router;
