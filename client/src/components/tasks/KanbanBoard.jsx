import { useState } from 'react';
import { Calendar, GripVertical } from 'lucide-react';
import { PRIORITY_LABELS, PRIORITY_STYLES } from '../../utils/constants';
import { formatDate, getInitials, isOverdue } from '../../utils/formatters';
import { Badge } from '../common/Badge';

const COLUMNS = [
  { id: 'todo', title: 'To Do', accent: 'bg-slate-400' },
  { id: 'in-progress', title: 'In Progress', accent: 'bg-blue-500' },
  { id: 'completed', title: 'Completed', accent: 'bg-emerald-500' }
];

export function KanbanBoard({ tasks, currentUser, onStatusChange, onSelectTask }) {
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);

  function canUpdateTask(task) {
    if (!currentUser) return false;
    if (currentUser.role === 'admin') return true;
    const isOwner =
      String(task.project?.owner?._id || task.project?.owner) === String(currentUser._id);
    const isAssignee =
      String(task.assignedTo?._id || task.assignedTo) === String(currentUser._id);
    return (currentUser.role === 'manager' && isOwner) || isAssignee;
  }

  function handleDragStart(event, task) {
    if (!canUpdateTask(task)) {
      event.preventDefault();
      return;
    }
    setDraggedTaskId(task._id);
    event.dataTransfer.setData('text/plain', task._id);
    event.dataTransfer.effectAllowed = 'move';
  }

  function handleDrop(event, targetStatus) {
    event.preventDefault();
    const taskId = event.dataTransfer.getData('text/plain') || draggedTaskId;
    setDragOverCol(null);
    setDraggedTaskId(null);

    if (!taskId) return;
    const task = tasks.find((t) => t._id === taskId);
    if (task && task.status !== targetStatus && canUpdateTask(task)) {
      onStatusChange(task._id, targetStatus);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {COLUMNS.map((column) => {
        const columnTasks = tasks.filter((t) => t.status === column.id);
        const isOver = dragOverCol === column.id;

        return (
          <div
            key={column.id}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverCol(column.id);
            }}
            onDragLeave={() => setDragOverCol(null)}
            onDrop={(e) => handleDrop(e, column.id)}
            className={`flex flex-col rounded-xl border bg-slate-100/70 p-3.5 min-h-[420px] transition ${
              isOver ? 'border-brand-400 bg-brand-50/40' : 'border-slate-200'
            }`}
          >
            <div className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${column.accent}`} />
                <h3 className="text-sm font-semibold text-slate-800">{column.title}</h3>
              </div>
              <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 border border-slate-200">
                {columnTasks.length}
              </span>
            </div>

            <div className="flex-1 space-y-2.5">
              {columnTasks.length === 0 ? (
                <div className="flex h-28 items-center justify-center rounded-lg border border-dashed border-slate-300 text-xs text-slate-400">
                  Drop tasks here
                </div>
              ) : (
                columnTasks.map((task) => {
                  const allowed = canUpdateTask(task);
                  const overdue = isOverdue(task.dueDate, task.status);

                  return (
                    <div
                      key={task._id}
                      draggable={allowed}
                      onDragStart={(e) => handleDragStart(e, task)}
                      onDragEnd={() => {
                        setDraggedTaskId(null);
                        setDragOverCol(null);
                      }}
                      className={`card p-3.5 transition ${
                        allowed ? 'cursor-grab active:cursor-grabbing hover:border-slate-300' : ''
                      } ${draggedTaskId === task._id ? 'opacity-50' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <Badge className={PRIORITY_STYLES[task.priority] || ''}>
                          {PRIORITY_LABELS[task.priority]}
                        </Badge>
                        {allowed && <GripVertical className="w-4 h-4 text-slate-300 shrink-0" />}
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectTask(task)}
                        className="mt-2 block text-left text-sm font-semibold text-slate-900 hover:text-brand-600"
                      >
                        {task.title}
                      </button>

                      {task.project?.name && (
                        <p className="mt-1 text-xs text-slate-500">{task.project.name}</p>
                      )}

                      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                        <div className="flex items-center gap-1.5 text-slate-600">
                          {task.assignedTo ? (
                            <>
                              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-brand-100 text-[10px] font-semibold text-brand-700">
                                {getInitials(task.assignedTo.name)}
                              </span>
                              <span className="truncate max-w-[110px]">
                                {task.assignedTo.name}
                              </span>
                            </>
                          ) : (
                            <span className="text-slate-400 italic">Unassigned</span>
                          )}
                        </div>

                        <span
                          className={`flex items-center gap-1 ${
                            overdue ? 'font-medium text-rose-600' : 'text-slate-500'
                          }`}
                        >
                          <Calendar className="w-3 h-3" />
                          {formatDate(task.dueDate)}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
