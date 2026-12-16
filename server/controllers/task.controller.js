import {
  createTask,
  deleteTask,
  getTaskById,
  listTasks,
  updateTask,
  updateTaskStatus
} from '../services/task.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createTaskHandler = asyncHandler(async (req, res) => {
  const task = await createTask(req.body, req.user);
  return sendSuccess(res, 201, 'Task created successfully', { task });
});

export const getTasksHandler = asyncHandler(async (req, res) => {
  const { items, meta } = await listTasks(req.user, req.query);
  return sendSuccess(res, 200, 'Tasks retrieved successfully', { tasks: items }, meta);
});

export const getTaskByIdHandler = asyncHandler(async (req, res) => {
  const task = await getTaskById(req.params.id, req.user);
  return sendSuccess(res, 200, 'Task retrieved successfully', { task });
});

export const updateTaskHandler = asyncHandler(async (req, res) => {
  const task = await updateTask(req.params.id, req.body, req.user);
  return sendSuccess(res, 200, 'Task updated successfully', { task });
});

export const updateTaskStatusHandler = asyncHandler(async (req, res) => {
  const task = await updateTaskStatus(req.params.id, req.body.status, req.user);
  return sendSuccess(res, 200, 'Task status updated successfully', { task });
});

export const deleteTaskHandler = asyncHandler(async (req, res) => {
  const result = await deleteTask(req.params.id, req.user);
  return sendSuccess(res, 200, 'Task deleted successfully', result);
});
