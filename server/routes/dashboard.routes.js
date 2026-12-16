import { Router } from 'express';
import {
  getProjectProgressHandler,
  getStatsHandler,
  getTaskDistributionHandler
} from '../controllers/dashboard.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

router.use(protect);

router.get('/stats', getStatsHandler);
router.get('/project-progress', getProjectProgressHandler);
router.get('/task-distribution', getTaskDistributionHandler);

export default router;
