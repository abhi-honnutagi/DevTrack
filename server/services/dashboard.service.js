import Project from '../models/Project.js';
import Task from '../models/Task.js';
import { getAccessibleProjectIds } from '../utils/access.js';

/**
 * Computes top-level KPI metrics scoped to projects visible to the current user.
 */
export async function getDashboardStats(user) {
  const accessibleIds = await getAccessibleProjectIds(user);
  const projectFilter = accessibleIds === null ? {} : { _id: { $in: accessibleIds } };
  const taskFilter = accessibleIds === null ? {} : { project: { $in: accessibleIds } };
  const now = new Date();

  const [
    totalProjects,
    activeProjects,
    planningProjects,
    completedProjects,
    totalTasks,
    todoTasks,
    inProgressTasks,
    completedTasks,
    overdueTasks
  ] = await Promise.all([
    Project.countDocuments(projectFilter),
    Project.countDocuments({ ...projectFilter, status: 'active' }),
    Project.countDocuments({ ...projectFilter, status: 'planning' }),
    Project.countDocuments({ ...projectFilter, status: 'completed' }),
    Task.countDocuments(taskFilter),
    Task.countDocuments({ ...taskFilter, status: 'todo' }),
    Task.countDocuments({ ...taskFilter, status: 'in-progress' }),
    Task.countDocuments({ ...taskFilter, status: 'completed' }),
    Task.countDocuments({
      ...taskFilter,
      status: { $ne: 'completed' },
      dueDate: { $lt: now }
    })
  ]);

  const pendingTasks = todoTasks + inProgressTasks;
  const completionPercentage =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return {
    totalProjects,
    activeProjects,
    planningProjects,
    completedProjects,
    totalTasks,
    todoTasks,
    inProgressTasks,
    pendingTasks,
    completedTasks,
    overdueTasks,
    completionPercentage
  };
}

/**
 * Returns per-project task counts and completion percentages for dashboard bar charts.
 */
export async function getProjectProgress(user) {
  const accessibleIds = await getAccessibleProjectIds(user);
  const projectFilter = accessibleIds === null ? {} : { _id: { $in: accessibleIds } };

  const projects = await Project.find(projectFilter)
    .select('name status deadline')
    .sort({ createdAt: -1 })
    .limit(8)
    .lean();

  const projectIds = projects.map((p) => p._id);
  const grouped = await Task.aggregate([
    { $match: { project: { $in: projectIds } } },
    {
      $group: {
        _id: '$project',
        totalTasks: { $sum: 1 },
        completedTasks: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
        },
        inProgressTasks: {
          $sum: { $cond: [{ $eq: ['$status', 'in-progress'] }, 1, 0] }
        },
        todoTasks: {
          $sum: { $cond: [{ $eq: ['$status', 'todo'] }, 1, 0] }
        }
      }
    }
  ]);

  const map = new Map(grouped.map((g) => [String(g._id), g]));

  return projects.map((project) => {
    const stats = map.get(String(project._id)) || {
      totalTasks: 0,
      completedTasks: 0,
      inProgressTasks: 0,
      todoTasks: 0
    };
    const progress =
      stats.totalTasks > 0 ? Math.round((stats.completedTasks / stats.totalTasks) * 100) : 0;
    return {
      projectId: project._id,
      name: project.name,
      status: project.status,
      deadline: project.deadline,
      totalTasks: stats.totalTasks,
      completedTasks: stats.completedTasks,
      inProgressTasks: stats.inProgressTasks,
      todoTasks: stats.todoTasks,
      progress
    };
  });
}

/**
 * Returns task distribution grouped by status and priority for dashboard charts.
 */
export async function getTaskDistribution(user) {
  const accessibleIds = await getAccessibleProjectIds(user);
  const matchStage = accessibleIds === null ? {} : { project: { $in: accessibleIds } };

  const [byStatusRaw, byPriorityRaw] = await Promise.all([
    Task.aggregate([
      { $match: matchStage },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]),
    Task.aggregate([
      { $match: matchStage },
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ])
  ]);

  const statusLabels = [
    { key: 'todo', label: 'To Do' },
    { key: 'in-progress', label: 'In Progress' },
    { key: 'completed', label: 'Completed' }
  ];
  const priorityLabels = [
    { key: 'low', label: 'Low' },
    { key: 'medium', label: 'Medium' },
    { key: 'high', label: 'High' }
  ];

  const statusMap = new Map(byStatusRaw.map((s) => [s._id, s.count]));
  const priorityMap = new Map(byPriorityRaw.map((p) => [p._id, p.count]));

  return {
    byStatus: statusLabels.map((item) => ({
      status: item.key,
      name: item.label,
      value: statusMap.get(item.key) || 0
    })),
    byPriority: priorityLabels.map((item) => ({
      priority: item.key,
      name: item.label,
      value: priorityMap.get(item.key) || 0
    }))
  };
}
