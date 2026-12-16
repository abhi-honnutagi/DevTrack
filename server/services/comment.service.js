import Comment from '../models/Comment.js';
import Task from '../models/Task.js';
import { AppError } from '../utils/AppError.js';
import { assertProjectAccess } from '../utils/access.js';
import { logActivity } from './activity.service.js';

export async function addTaskComment(taskId, content, user) {
  const task = await Task.findById(taskId).populate('project');
  if (!task) {
    throw new AppError('Task not found.', 404);
  }

  assertProjectAccess(task.project, user);

  const comment = await Comment.create({
    task: task._id,
    user: user._id,
    content
  });

  await logActivity({
    user: user._id,
    project: task.project._id,
    task: task._id,
    action: 'comment_added',
    description: `${user.name} commented on task "${task.title}"`
  });

  return Comment.findById(comment._id).populate('user', 'name email role').lean();
}

export async function listTaskComments(taskId, user) {
  const task = await Task.findById(taskId).populate('project');
  if (!task) {
    throw new AppError('Task not found.', 404);
  }

  assertProjectAccess(task.project, user);

  return Comment.find({ task: task._id })
    .sort({ createdAt: -1 })
    .populate('user', 'name email role')
    .lean();
}
