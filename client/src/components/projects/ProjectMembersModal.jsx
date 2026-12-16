import { UserMinus, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { ROLE_LABELS } from '../../utils/constants';
import { getInitials } from '../../utils/formatters';
import { Modal } from '../common/Modal';

export function ProjectMembersModal({
  isOpen,
  onClose,
  project,
  allUsers,
  onAddMember,
  onRemoveMember
}) {
  const [selectedUserId, setSelectedUserId] = useState('');
  const [busy, setBusy] = useState(false);

  if (!project) return null;

  const memberIds = new Set((project.members || []).map((m) => String(m._id || m)));
  const availableUsers = allUsers.filter(
    (u) => u.isActive !== false && !memberIds.has(String(u._id))
  );

  async function handleAdd(e) {
    e.preventDefault();
    if (!selectedUserId) return;
    setBusy(true);
    try {
      await onAddMember(selectedUserId);
      setSelectedUserId('');
    } finally {
      setBusy(false);
    }
  }

  async function handleRemove(userId) {
    setBusy(true);
    try {
      await onRemoveMember(userId);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Manage Project Members"
      subtitle={project.name}
    >
      <form onSubmit={handleAdd} className="flex gap-2 mb-5">
        <select
          className="input-field flex-1"
          value={selectedUserId}
          onChange={(e) => setSelectedUserId(e.target.value)}
        >
          <option value="">Select a user to add...</option>
          {availableUsers.map((u) => (
            <option key={u._id} value={u._id}>
              {u.name} ({ROLE_LABELS[u.role] || u.role})
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="btn-primary shrink-0"
          disabled={!selectedUserId || busy}
        >
          <UserPlus className="w-4 h-4" />
          Add
        </button>
      </form>

      <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
        {(project.members || []).map((member) => {
          const isOwner = String(member._id) === String(project.owner?._id || project.owner);
          return (
            <div key={member._id} className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
                  {getInitials(member.name)}
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    {member.name}{' '}
                    {isOwner && (
                      <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                        Owner
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-slate-500">{member.email}</p>
                </div>
              </div>
              {!isOwner && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleRemove(member._id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                  title="Remove member"
                  aria-label={`Remove ${member.name}`}
                >
                  <UserMinus className="w-4 h-4" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </Modal>
  );
}
