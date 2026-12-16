import Activity from '../models/Activity.js';
import Project from '../models/Project.js';
import { AppError } from '../utils/AppError.js';
import { assertProjectAccess, getAccessibleProjectIds } from '../utils/access.js';

/**
 * Persists an audit trail activity entry.
 */
export async function logActivity({ user, project = null, task = null, action, description }) {
  return Activity.create({
    user,
    project,
    task,
    action,
    description
  });
}

/**
 * Lists recent activities scoped to projects the user can access.
 */
export async function listActivities(user, { page = 1, limit = 20, projectId = null }) {
  const filter = {};

  if (projectId) {
    const project = await Project.findById(projectId).lean();
    if (!project) {
      throw new AppError('Project not found.', 404);
    }
    assertProjectAccess(project, user);
    filter.project = project._id;
  } else {
    const accessibleIds = await getAccessibleProjectIds(user);
    if (accessibleIds !== null) {
      filter.project = { $in: accessibleIds };
    }
  }

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Activity.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'name email role')
      .populate('project', 'name')
      .populate('task', 'title status')
      .lean(),
    Activity.countDocuments(filter)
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
