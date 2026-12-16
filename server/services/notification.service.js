import Task from '../models/Task.js';
import Project from '../models/Project.js';
import { getAccessibleProjectIds } from '../utils/access.js';

/**
 * Generates real-time deadline notifications (overdue and due within 48 hours)
 * based on tasks assigned to the user (or in projects they manage/administer).
 */
export async function getDeadlineNotifications(user) {
  const now = new Date();
  const upcomingCutoff = new Date(now.getTime() + 48 * 60 * 60 * 1000);
  const accessibleIds = await getAccessibleProjectIds(user);

  const taskFilter = {
    status: { $ne: 'completed' },
    dueDate: { $lte: upcomingCutoff }
  };

  if (user.role === 'member') {
    taskFilter.assignedTo = user._id;
  } else if (accessibleIds !== null) {
    taskFilter.project = { $in: accessibleIds };
  }

  const projectFilter = {
    status: { $ne: 'completed' },
    deadline: { $lte: upcomingCutoff }
  };
  if (accessibleIds !== null) {
    projectFilter._id = { $in: accessibleIds };
  }

  const [urgentTasks, urgentProjects] = await Promise.all([
    Task.find(taskFilter)
      .sort({ dueDate: 1 })
      .limit(15)
      .populate('project', 'name')
      .populate('assignedTo', 'name')
      .lean(),
    Project.find(projectFilter).sort({ deadline: 1 }).limit(10).lean()
  ]);

  const taskReminders = urgentTasks.map((task) => {
    const isOverdue = new Date(task.dueDate) < now;
    return {
      id: `task-${task._id}`,
      type: 'task',
      severity: isOverdue ? 'overdue' : 'upcoming',
      title: task.title,
      projectName: task.project?.name || 'Project',
      projectId: task.project?._id || null,
      taskId: task._id,
      dueDate: task.dueDate,
      message: isOverdue
        ? `Task "${task.title}" is overdue`
        : `Task "${task.title}" is due soon`
    };
  });

  const projectReminders = urgentProjects.map((project) => {
    const isOverdue = new Date(project.deadline) < now;
    return {
      id: `project-${project._id}`,
      type: 'project',
      severity: isOverdue ? 'overdue' : 'upcoming',
      title: project.name,
      projectName: project.name,
      projectId: project._id,
      taskId: null,
      dueDate: project.deadline,
      message: isOverdue
        ? `Project "${project.name}" passed its deadline`
        : `Project "${project.name}" deadline is approaching`
    };
  });

  const items = [...taskReminders, ...projectReminders].sort(
    (a, b) => new Date(a.dueDate) - new Date(b.dueDate)
  );

  return {
    items,
    unreadCount: items.length
  };
}
