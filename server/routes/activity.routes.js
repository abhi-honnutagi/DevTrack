import { Router } from 'express';
import { getActivitiesHandler } from '../controllers/activity.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

router.use(protect);
router.get('/', getActivitiesHandler);

export default router;
