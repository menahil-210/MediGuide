import { Router } from 'express';
import {
  checkDrugInteractions,
  getDrugDetails,
  searchDrugs,
} from '../controllers/drug.controller.js';
import { authenticate } from '../middleware/authenticate.js';

const router = Router();

router.get('/search', searchDrugs);
router.post('/interactions/check', authenticate, checkDrugInteractions);
router.get('/:name', getDrugDetails);

export default router;
