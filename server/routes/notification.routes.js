import { Router } from 'express';
import { getNotificationsHandler } from '../controllers/notification.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

router.use(protect);
router.get('/', getNotificationsHandler);

export default router;
