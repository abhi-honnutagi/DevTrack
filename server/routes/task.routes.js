import { Router } from 'express';
import { addCommentHandler, getCommentsHandler } from '../controllers/comment.controller.js';
import {
  createTaskHandler,
  deleteTaskHandler,
  getTaskByIdHandler,
  getTasksHandler,
  updateTaskHandler,
  updateTaskStatusHandler
} from '../controllers/task.controller.js';
import { authorize, protect } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { createCommentSchema } from '../validators/comment.validator.js';
import { idParamSchema } from '../validators/common.validator.js';
import {
  createTaskSchema,
  listTasksSchema,
  updateTaskSchema,
  updateTaskStatusSchema
} from '../validators/task.validator.js';

const router = Router();

router.use(protect);

router
  .route('/')
  .post(authorize('admin', 'manager'), validate(createTaskSchema), createTaskHandler)
  .get(validate(listTasksSchema), getTasksHandler);

router
  .route('/:id')
  .get(validate(idParamSchema), getTaskByIdHandler)
  .put(authorize('admin', 'manager'), validate(updateTaskSchema), updateTaskHandler)
  .delete(authorize('admin', 'manager'), validate(idParamSchema), deleteTaskHandler);

router.patch('/:id/status', validate(updateTaskStatusSchema), updateTaskStatusHandler);

router
  .route('/:id/comments')
  .post(validate(createCommentSchema), addCommentHandler)
  .get(validate(idParamSchema), getCommentsHandler);

export default router;
