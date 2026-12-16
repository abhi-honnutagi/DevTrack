import Project from '../models/Project.js';
import Task from '../models/Task.js';
import Comment from '../models/Comment.js';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import {
  assertProjectAccess,
  assertProjectManageAccess,
  getAccessibleProjectIds,
  isUserInProject
} from '../utils/access.js';
import { logActivity } from './activity.service.js';

async function validateAssignee(project, assigneeId) {
  if (!assigneeId) return null;

  const assignee = await User.findOne({ _id: assigneeId, isActive: true }).lean();
  if (!assignee) {
    throw new AppError('Assigned user not found or inactive.', 400);
  }

  if (!isUserInProject(project, assigneeId)) {
    throw new AppError(
      'Cannot assign task to a user who is not a member of this project.',
      400
    );
  }

  return assignee;
}

function populateTask(query) {
  return query
    .populate('project', 'name status deadline owner members')
    .populate('assignedTo', 'name email role')
    .populate('createdBy', 'name email role');
}

export async function createTask(payload, user) {
  const project = await Project.findById(payload.project);
  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  assertProjectManageAccess(project, user);
  const assignee = await validateAssignee(project, payload.assignedTo);

  const task = await Task.create({
    title: payload.title,
    description: payload.description || '',
    project: project._id,
    assignedTo: payload.assignedTo || null,
    createdBy: user._id,
    priority: payload.priority || 'medium',
    status: payload.status || 'todo',
    dueDate: payload.dueDate
  });

  await logActivity({
    user: user._id,
    project: project._id,
    task: task._id,
    action: 'task_created',
    description: `${user.name} created task "${task.title}"${assignee ? ` and assigned it to ${assignee.name}` : ''}`
  });

  return populateTask(Task.findById(task._id)).lean();
}

export async function listTasks(user, query) {
  const {
    q = '',
    project = 'all',
    status = 'all',
    priority = 'all',
    assignedTo = 'all',
    overdue,
    page = 1,
    limit = 10
  } = query;

  const filter = {};
  const accessibleProjectIds = await getAccessibleProjectIds(user);

  if (project && project !== 'all') {
    const targetProject = await Project.findById(project).lean();
    if (!targetProject) {
      throw new AppError('Project not found.', 404);
    }
    assertProjectAccess(targetProject, user);
    filter.project = targetProject._id;
  } else if (accessibleProjectIds !== null) {
    filter.project = { $in: accessibleProjectIds };
  }

  if (status && status !== 'all') {
    filter.status = status;
  }

  if (priority && priority !== 'all') {
    filter.priority = priority;
  }

  if (assignedTo === 'me') {
    filter.assignedTo = user._id;
  } else if (assignedTo && assignedTo !== 'all') {
    filter.assignedTo = assignedTo;
  }

  if (overdue === 'true') {
    filter.status = { $ne: 'completed' };
    filter.dueDate = { $lt: new Date() };
  }

  if (q) {
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    populateTask(Task.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit)).lean(),
    Task.countDocuments(filter)
  ]);

  return {
    items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit))
    }
  };
}

export async function getTaskById(taskId, user) {
  const task = await populateTask(Task.findById(taskId)).lean();
  if (!task) {
    throw new AppError('Task not found.', 404);
  }

  assertProjectAccess(task.project, user);
  return task;
}

export async function updateTask(taskId, updates, user) {
  const task = await Task.findById(taskId);
  if (!task) {
    throw new AppError('Task not found.', 404);
  }

  const project = await Project.findById(task.project);
  if (!project) {
    throw new AppError('Parent project not found.', 404);
  }

  assertProjectManageAccess(project, user);

  const prevAssignee = task.assignedTo ? String(task.assignedTo) : null;
  const prevStatus = task.status;

  if (updates.assignedTo !== undefined) {
    await validateAssignee(project, updates.assignedTo);
  }

  Object.assign(task, updates);
  await task.save();

  if (updates.assignedTo !== undefined && String(updates.assignedTo || '') !== (prevAssignee || '')) {
    const assignee = updates.assignedTo ? await User.findById(updates.assignedTo).lean() : null;
    await logActivity({
      user: user._id,
      project: project._id,
      task: task._id,
      action: 'task_assigned',
      description: assignee
        ? `${user.name} assigned task "${task.title}" to ${assignee.name}`
        : `${user.name} unassigned task "${task.title}"`
    });
  } else if (updates.status && updates.status !== prevStatus) {
    await logActivity({
      user: user._id,
      project: project._id,
      task: task._id,
      action: 'task_status_changed',
      description: `${user.name} moved "${task.title}" from ${prevStatus} to ${updates.status}`
    });
  } else {
    await logActivity({
      user: user._id,
      project: project._id,
      task: task._id,
      action: 'task_updated',
      description: `${user.name} updated task "${task.title}"`
    });
  }

  return populateTask(Task.findById(task._id)).lean();
}

export async function updateTaskStatus(taskId, status, user) {
  const task = await Task.findById(taskId);
  if (!task) {
    throw new AppError('Task not found.', 404);
  }

  const project = await Project.findById(task.project);
  if (!project) {
    throw new AppError('Parent project not found.', 404);
  }

  const isAdmin = user.role === 'admin';
  const isOwner = String(project.owner) === String(user._id);
  const isAssignee = task.assignedTo && String(task.assignedTo) === String(user._id);

  if (!isAdmin && !isOwner && !isAssignee) {
    throw new AppError(
      'Only an admin, the project owner, or the assigned member can update task status.',
      403
    );
  }

  const prevStatus = task.status;
  if (prevStatus !== status) {
    task.status = status;
    await task.save();

    await logActivity({
      user: user._id,
      project: project._id,
      task: task._id,
      action: 'task_status_changed',
      description: `${user.name} changed "${task.title}" status from ${prevStatus} to ${status}`
    });
  }

  return populateTask(Task.findById(task._id)).lean();
}

export async function deleteTask(taskId, user) {
  const task = await Task.findById(taskId);
  if (!task) {
    throw new AppError('Task not found.', 404);
  }

  const project = await Project.findById(task.project);
  if (!project) {
    throw new AppError('Parent project not found.', 404);
  }

  assertProjectManageAccess(project, user);

  await Promise.all([
    Comment.deleteMany({ task: task._id }),
    Task.deleteOne({ _id: task._id })
  ]);

  await logActivity({
    user: user._id,
    project: project._id,
    action: 'task_deleted',
    description: `${user.name} deleted task "${task.title}"`
  });

  return { id: task._id, title: task.title };
}
