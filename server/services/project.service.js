import Project from '../models/Project.js';
import Task from '../models/Task.js';
import Comment from '../models/Comment.js';
import Activity from '../models/Activity.js';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { assertProjectAccess, assertProjectManageAccess } from '../utils/access.js';
import { logActivity } from './activity.service.js';

/**
 * Validates that all provided member IDs belong to active users and always includes the owner.
 */
async function resolveValidatedMembers(ownerId, memberIds = []) {
  const uniqueIds = Array.from(new Set([String(ownerId), ...memberIds.map(String)]));
  const activeUsers = await User.find({
    _id: { $in: uniqueIds },
    isActive: true
  })
    .select('_id')
    .lean();

  if (activeUsers.length !== uniqueIds.length) {
    throw new AppError('One or more selected team members are invalid or inactive.', 400);
  }

  return uniqueIds;
}

export async function createProject(payload, user) {
  if (payload.startDate && new Date(payload.deadline) < new Date(payload.startDate)) {
    throw new AppError('Project deadline cannot be earlier than the start date.', 400);
  }

  const members = await resolveValidatedMembers(user._id, payload.members);

  const project = await Project.create({
    name: payload.name,
    description: payload.description || '',
    owner: user._id,
    members,
    status: payload.status || 'active',
    startDate: payload.startDate || new Date(),
    deadline: payload.deadline
  });

  await logActivity({
    user: user._id,
    project: project._id,
    action: 'project_created',
    description: `${user.name} created project "${project.name}"`
  });

  return Project.findById(project._id)
    .populate('owner', 'name email role')
    .populate('members', 'name email role')
    .lean();
}

export async function listProjects(user, { q = '', status = 'all', page = 1, limit = 10 }) {
  const filter = {};

  if (user.role !== 'admin') {
    filter.$or = [{ owner: user._id }, { members: user._id }];
  }

  if (status && status !== 'all') {
    filter.status = status;
  }

  if (q) {
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$and = [{ $or: [{ name: regex }, { description: regex }] }];
  }

  const skip = (page - 1) * limit;
  const [projects, total] = await Promise.all([
    Project.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('owner', 'name email role')
      .populate('members', 'name email role')
      .lean(),
    Project.countDocuments(filter)
  ]);

  const projectIds = projects.map((p) => p._id);
  const taskCounts = await Task.aggregate([
    { $match: { project: { $in: projectIds } } },
    {
      $group: {
        _id: '$project',
        totalTasks: { $sum: 1 },
        completedTasks: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
        }
      }
    }
  ]);

  const countMap = new Map(taskCounts.map((c) => [String(c._id), c]));
  const items = projects.map((project) => {
    const counts = countMap.get(String(project._id)) || { totalTasks: 0, completedTasks: 0 };
    const progress =
      counts.totalTasks > 0 ? Math.round((counts.completedTasks / counts.totalTasks) * 100) : 0;
    return {
      ...project,
      taskStats: {
        totalTasks: counts.totalTasks,
        completedTasks: counts.completedTasks,
        progress
      }
    };
  });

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

export async function getProjectById(projectId, user) {
  const project = await Project.findById(projectId)
    .populate('owner', 'name email role')
    .populate('members', 'name email role')
    .lean();

  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  assertProjectAccess(project, user);

  const tasks = await Task.find({ project: project._id }).select('status dueDate').lean();
  const now = new Date();
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const overdueTasks = tasks.filter(
    (t) => t.status !== 'completed' && new Date(t.dueDate) < now
  ).length;

  return {
    ...project,
    taskStats: {
      totalTasks,
      completedTasks,
      overdueTasks,
      progress: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
    }
  };
}

export async function updateProject(projectId, updates, user) {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  assertProjectManageAccess(project, user);

  const nextStart = updates.startDate ? new Date(updates.startDate) : project.startDate;
  const nextDeadline = updates.deadline ? new Date(updates.deadline) : project.deadline;
  if (nextStart && nextDeadline < nextStart) {
    throw new AppError('Project deadline cannot be earlier than the start date.', 400);
  }

  if (updates.members) {
    updates.members = await resolveValidatedMembers(project.owner, updates.members);
  }

  Object.assign(project, updates);
  await project.save();

  await logActivity({
    user: user._id,
    project: project._id,
    action: 'project_updated',
    description: `${user.name} updated project "${project.name}"`
  });

  return getProjectById(project._id, user);
}

export async function deleteProject(projectId, user) {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  assertProjectManageAccess(project, user);

  const taskIds = await Task.find({ project: project._id }).distinct('_id');
  await Promise.all([
    Comment.deleteMany({ task: { $in: taskIds } }),
    Task.deleteMany({ project: project._id }),
    Activity.deleteMany({ project: project._id }),
    Project.deleteOne({ _id: project._id })
  ]);

  return { id: project._id, name: project.name };
}

export async function addProjectMember(projectId, userId, actingUser) {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  assertProjectManageAccess(project, actingUser);

  const member = await User.findOne({ _id: userId, isActive: true }).lean();
  if (!member) {
    throw new AppError('User not found or inactive.', 404);
  }

  const alreadyMember = project.members.some((m) => String(m) === String(userId));
  if (!alreadyMember) {
    project.members.push(member._id);
    await project.save();

    await logActivity({
      user: actingUser._id,
      project: project._id,
      action: 'member_added',
      description: `${actingUser.name} added ${member.name} to "${project.name}"`
    });
  }

  return getProjectById(project._id, actingUser);
}

export async function removeProjectMember(projectId, userId, actingUser) {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  assertProjectManageAccess(project, actingUser);

  if (String(project.owner) === String(userId)) {
    throw new AppError('Project owner cannot be removed from the project.', 400);
  }

  const member = await User.findById(userId).lean();
  project.members = project.members.filter((m) => String(m) !== String(userId));
  await project.save();

  // Unassign tasks in this project held by the removed member
  await Task.updateMany(
    { project: project._id, assignedTo: userId },
    { $set: { assignedTo: null } }
  );

  await logActivity({
    user: actingUser._id,
    project: project._id,
    action: 'member_removed',
    description: `${actingUser.name} removed ${member?.name || 'member'} from "${project.name}"`
  });

  return getProjectById(project._id, actingUser);
}
