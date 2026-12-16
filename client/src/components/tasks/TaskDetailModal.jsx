import { useEffect, useState } from 'react';
import { Calendar, MessageSquare, Send, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { addTaskComment, getTaskComments } from '../../services/taskService';
import {
  PRIORITY_LABELS,
  PRIORITY_STYLES,
  TASK_STATUS_LABELS,
  TASK_STATUS_STYLES
} from '../../utils/constants';
import {
  extractErrorMessage,
  formatDate,
  formatRelativeTime,
  getInitials,
  isOverdue
} from '../../utils/formatters';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';

export function TaskDetailModal({ task, isOpen, onClose, onStatusChange }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [content, setContent] = useState('');
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    if (!isOpen || !task?._id) return;
    let active = true;
    setLoadingComments(true);
    getTaskComments(task._id)
      .then((list) => {
        if (active) setComments(list);
      })
      .catch(() => {
        if (active) setComments([]);
      })
      .finally(() => {
        if (active) setLoadingComments(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, task?._id]);

  if (!task) return null;

  const canChangeStatus =
    user?.role === 'admin' ||
    String(task.project?.owner?._id || task.project?.owner) === String(user?._id) ||
    String(task.assignedTo?._id || task.assignedTo) === String(user?._id);

  async function handleCommentSubmit(e) {
    e.preventDefault();
    if (!content.trim()) return;
    setPosting(true);
    try {
      const created = await addTaskComment(task._id, content.trim());
      setComments((prev) => [created, ...prev]);
      setContent('');
      showToast('Comment posted');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setPosting(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={task.title}
      subtitle={task.project?.name ? `Project: ${task.project.name}` : undefined}
      size="lg"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className={TASK_STATUS_STYLES[task.status] || ''}>
            {TASK_STATUS_LABELS[task.status] || task.status}
          </Badge>
          <Badge className={PRIORITY_STYLES[task.priority] || ''}>
            {PRIORITY_LABELS[task.priority] || task.priority} Priority
          </Badge>
          {isOverdue(task.dueDate, task.status) && (
            <Badge className="bg-rose-50 text-rose-700 border-rose-200">Overdue</Badge>
          )}
        </div>

        <p className="text-sm text-slate-700 whitespace-pre-line rounded-xl bg-slate-50 border border-slate-200/80 p-4">
          {task.description || 'No description provided for this task.'}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-lg border border-slate-200 p-3">
            <span className="text-slate-400 flex items-center gap-1">
              <User className="w-3.5 h-3.5" /> Assignee
            </span>
            <p className="mt-1 font-medium text-slate-900">
              {task.assignedTo?.name || 'Unassigned'}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 p-3">
            <span className="text-slate-400 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> Due Date
            </span>
            <p className="mt-1 font-medium text-slate-900">{formatDate(task.dueDate)}</p>
          </div>
          <div className="rounded-lg border border-slate-200 p-3">
            <span className="text-slate-400">Update Status</span>
            {canChangeStatus ? (
              <select
                className="input-field mt-1 py-1 text-xs"
                value={task.status}
                onChange={(e) => onStatusChange(task._id, e.target.value)}
              >
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            ) : (
              <p className="mt-1 font-medium text-slate-700">
                {TASK_STATUS_LABELS[task.status]}
              </p>
            )}
          </div>
        </div>

        <div className="border-t border-slate-200 pt-4">
          <div className="flex items-center gap-2 mb-3">
            <MessageSquare className="w-4 h-4 text-slate-500" />
            <h3 className="text-sm font-semibold text-slate-900">
              Discussion ({comments.length})
            </h3>
          </div>

          <form onSubmit={handleCommentSubmit} className="flex gap-2 mb-4">
            <input
              type="text"
              className="input-field flex-1"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write a comment or progress update..."
            />
            <button
              type="submit"
              className="btn-primary shrink-0"
              disabled={posting || !content.trim()}
            >
              <Send className="w-4 h-4" />
              Post
            </button>
          </form>

          {loadingComments ? (
            <p className="text-xs text-slate-400 py-4 text-center">Loading comments...</p>
          ) : comments.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">
              No comments yet. Start the discussion above.
            </p>
          ) : (
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {comments.map((comment) => (
                <div key={comment._id} className="flex items-start gap-2.5 rounded-lg bg-slate-50 p-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-[11px] font-semibold text-brand-700">
                    {getInitials(comment.user?.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900">
                        {comment.user?.name}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {formatRelativeTime(comment.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-700">{comment.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
