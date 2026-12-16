import { useEffect, useMemo, useState } from 'react';
import { formatDateInput } from '../../utils/formatters';
import { Modal } from '../common/Modal';

export function TaskModal({
  isOpen,
  onClose,
  onSubmit,
  projects = [],
  defaultProjectId = '',
  initialData = null,
  submitting = false
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [priority, setPriority] = useState('medium');
  const [status, setStatus] = useState('todo');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialData) {
      setTitle(initialData.title || '');
      setDescription(initialData.description || '');
      setProjectId(initialData.project?._id || initialData.project || '');
      setAssignedTo(initialData.assignedTo?._id || initialData.assignedTo || '');
      setPriority(initialData.priority || 'medium');
      setStatus(initialData.status || 'todo');
      setDueDate(formatDateInput(initialData.dueDate));
    } else {
      const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      setTitle('');
      setDescription('');
      setProjectId(defaultProjectId || projects[0]?._id || '');
      setAssignedTo('');
      setPriority('medium');
      setStatus('todo');
      setDueDate(formatDateInput(nextWeek));
    }
  }, [isOpen, initialData, defaultProjectId, projects]);

  const selectedProject = useMemo(
    () => projects.find((p) => p._id === projectId),
    [projects, projectId]
  );

  const projectMembers = useMemo(() => {
    if (!selectedProject) return [];
    const list = [];
    const seen = new Set();
    if (selectedProject.owner && typeof selectedProject.owner === 'object') {
      seen.add(selectedProject.owner._id);
      list.push(selectedProject.owner);
    }
    for (const member of selectedProject.members || []) {
      if (member && typeof member === 'object' && !seen.has(member._id)) {
        seen.add(member._id);
        list.push(member);
      }
    }
    return list;
  }, [selectedProject]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!title.trim() || title.trim().length < 2) {
      setError('Task title must be at least 2 characters.');
      return;
    }
    if (!projectId) {
      setError('Please select a project.');
      return;
    }
    if (!dueDate) {
      setError('Please select a due date.');
      return;
    }

    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        assignedTo: assignedTo || null,
        priority,
        status,
        dueDate
      };
      if (!initialData) {
        payload.project = projectId;
      }
      await onSubmit(payload);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Unable to save task.');
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Task' : 'Create Task'}
      subtitle="Assign work, set priority, and track target deadlines."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Task Title *</label>
          <input
            type="text"
            className="input-field"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Implement JWT refresh middleware"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
          <textarea
            rows={3}
            className="input-field"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Acceptance criteria and implementation notes..."
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Project *</label>
            <select
              className="input-field"
              value={projectId}
              disabled={Boolean(initialData)}
              onChange={(e) => {
                setProjectId(e.target.value);
                setAssignedTo('');
              }}
              required
            >
              <option value="">Select project</option>
              {projects.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Assign To</label>
            <select
              className="input-field"
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
            >
              <option value="">Unassigned</option>
              {projectMembers.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.name} ({m.role})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Priority</label>
            <select
              className="input-field"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
            <select
              className="input-field"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Due Date *</label>
            <input
              type="date"
              className="input-field"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary" disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Saving...' : initialData ? 'Save Changes' : 'Create Task'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
