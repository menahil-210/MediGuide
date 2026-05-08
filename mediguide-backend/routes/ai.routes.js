import { Router } from 'express';
import { checkSymptoms, getRecommendations } from '../controllers/ai.controller.js';
import { authenticate } from '../middleware/authenticate.js';

const router = Router();

router.post('/symptoms', authenticate, checkSymptoms);
router.post('/recommendations', authenticate, getRecommendations);

export default router;
