import { useEffect, useState } from 'react';
import { formatDateInput } from '../../utils/formatters';
import { Modal } from '../common/Modal';

export function ProjectModal({ isOpen, onClose, onSubmit, initialData = null, users = [], submitting }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('active');
  const [startDate, setStartDate] = useState('');
  const [deadline, setDeadline] = useState('');
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialData) {
      setName(initialData.name || '');
      setDescription(initialData.description || '');
      setStatus(initialData.status || 'active');
      setStartDate(formatDateInput(initialData.startDate));
      setDeadline(formatDateInput(initialData.deadline));
      setSelectedMembers((initialData.members || []).map((m) => m._id || m));
    } else {
      const today = new Date();
      const twoWeeks = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000);
      setName('');
      setDescription('');
      setStatus('active');
      setStartDate(formatDateInput(today));
      setDeadline(formatDateInput(twoWeeks));
      setSelectedMembers([]);
    }
  }, [isOpen, initialData]);

  function toggleMember(userId) {
    setSelectedMembers((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (!name.trim() || name.trim().length < 2) {
      setError('Project name must be at least 2 characters.');
      return;
    }
    if (!deadline) {
      setError('Please select a project deadline.');
      return;
    }
    if (startDate && new Date(deadline) < new Date(startDate)) {
      setError('Deadline cannot be earlier than the start date.');
      return;
    }

    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim(),
        status,
        startDate: startDate || undefined,
        deadline,
        members: selectedMembers
      });
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Unable to save project.');
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Project' : 'Create New Project'}
      subtitle="Configure project timeline, status, and assigned team members."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Project Name *</label>
          <input
            type="text"
            className="input-field"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Customer Portal Redesign"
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
            placeholder="Scope, key deliverables, and milestones..."
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
            <select
              className="input-field"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="planning">Planning</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Start Date</label>
            <input
              type="date"
              className="input-field"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Deadline *</label>
            <input
              type="date"
              className="input-field"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">
            Team Members ({selectedMembers.length} selected)
          </label>
          <div className="max-h-40 overflow-y-auto rounded-lg border border-slate-200 divide-y divide-slate-100">
            {users.filter((u) => u.isActive !== false).map((u) => (
              <label
                key={u._id}
                className="flex items-center justify-between px-3 py-2 text-sm hover:bg-slate-50 cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={selectedMembers.includes(u._id)}
                    onChange={() => toggleMember(u._id)}
                    className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                  />
                  <div>
                    <p className="text-xs font-medium text-slate-800">{u.name}</p>
                    <p className="text-[11px] text-slate-400">{u.email}</p>
                  </div>
                </div>
                <span className="text-[11px] uppercase tracking-wide text-slate-400">
                  {u.role}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary" disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Saving...' : initialData ? 'Save Changes' : 'Create Project'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
