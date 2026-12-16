import { Router } from 'express';
import { getProjectActivitiesHandler } from '../controllers/activity.controller.js';
import {
  addMemberHandler,
  createProjectHandler,
  deleteProjectHandler,
  getProjectByIdHandler,
  getProjectsHandler,
  removeMemberHandler,
  updateProjectHandler
} from '../controllers/project.controller.js';
import { authorize, protect } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { idParamSchema } from '../validators/common.validator.js';
import {
  addMemberSchema,
  createProjectSchema,
  listProjectsSchema,
  removeMemberSchema,
  updateProjectSchema
} from '../validators/project.validator.js';

const router = Router();

router.use(protect);

router
  .route('/')
  .post(authorize('admin', 'manager'), validate(createProjectSchema), createProjectHandler)
  .get(validate(listProjectsSchema), getProjectsHandler);

router
  .route('/:id')
  .get(validate(idParamSchema), getProjectByIdHandler)
  .put(authorize('admin', 'manager'), validate(updateProjectSchema), updateProjectHandler)
  .delete(authorize('admin', 'manager'), validate(idParamSchema), deleteProjectHandler);

router.post(
  '/:id/members',
  authorize('admin', 'manager'),
  validate(addMemberSchema),
  addMemberHandler
);

router.delete(
  '/:id/members/:userId',
  authorize('admin', 'manager'),
  validate(removeMemberSchema),
  removeMemberHandler
);

router.get('/:id/activities', validate(idParamSchema), getProjectActivitiesHandler);

export default router;
