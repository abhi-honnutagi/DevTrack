import { Edit2, Eye, Trash2 } from 'lucide-react';
import {
  PRIORITY_LABELS,
  PRIORITY_STYLES,
  TASK_STATUS_LABELS,
  TASK_STATUS_STYLES
} from '../../utils/constants';
import { formatDate, isOverdue } from '../../utils/formatters';
import { Badge } from '../common/Badge';

export function TaskListTable({
  tasks,
  currentUser,
  onSelectTask,
  onStatusChange,
  onEditTask,
  onDeleteTask
}) {
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Task</th>
              <th className="px-4 py-3">Project</th>
              <th className="px-4 py-3">Assignee</th>
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Due Date</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {tasks.map((task) => {
              const isOwner =
                String(task.project?.owner?._id || task.project?.owner) ===
                String(currentUser?._id);
              const isAssignee =
                String(task.assignedTo?._id || task.assignedTo) === String(currentUser?._id);
              const canManage =
                currentUser?.role === 'admin' ||
                (currentUser?.role === 'manager' && isOwner);
              const canUpdateStatus = canManage || isAssignee;
              const overdue = isOverdue(task.dueDate, task.status);

              return (
                <tr key={task._id} className="hover:bg-slate-50/70 transition">
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => onSelectTask(task)}
                      className="text-left font-medium text-slate-900 hover:text-brand-600"
                    >
                      {task.title}
                    </button>
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">{task.project?.name || '—'}</td>
                  <td className="px-4 py-3.5 text-slate-600">
                    {task.assignedTo?.name || (
                      <span className="text-slate-400 italic">Unassigned</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge className={PRIORITY_STYLES[task.priority] || ''}>
                      {PRIORITY_LABELS[task.priority] || task.priority}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    {canUpdateStatus ? (
                      <select
                        aria-label={`Status for ${task.title}`}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none"
                        value={task.status}
                        onChange={(e) => onStatusChange(task._id, e.target.value)}
                      >
                        <option value="todo">To Do</option>
                        <option value="in-progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>
                    ) : (
                      <Badge className={TASK_STATUS_STYLES[task.status] || ''}>
                        {TASK_STATUS_LABELS[task.status] || task.status}
                      </Badge>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={overdue ? 'font-medium text-rose-600' : 'text-slate-600'}>
                      {formatDate(task.dueDate)}
                      {overdue ? ' (Overdue)' : ''}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onSelectTask(task)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        title="View details & comments"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {canManage && (
                        <>
                          <button
                            type="button"
                            onClick={() => onEditTask(task)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            title="Edit task"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteTask(task)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            title="Delete task"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
