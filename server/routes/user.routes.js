import { Router } from 'express';
import {
  changeUserRole,
  changeUserStatus,
  getUsers
} from '../controllers/user.controller.js';
import { authorize, protect } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { updateRoleSchema, updateUserStatusSchema } from '../validators/user.validator.js';

const router = Router();

router.use(protect);

router.get('/', getUsers);
router.patch('/:id/role', authorize('admin'), validate(updateRoleSchema), changeUserRole);
router.patch('/:id/status', authorize('admin'), validate(updateUserStatusSchema), changeUserStatus);

export default router;
