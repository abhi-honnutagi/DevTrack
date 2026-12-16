import { useCallback, useEffect, useState } from 'react';
import { ShieldCheck, Users } from 'lucide-react';
import { Badge } from '../components/common/Badge';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { Spinner } from '../components/common/Spinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getUsers, updateUserRole, updateUserStatus } from '../services/userService';
import { ROLE_BADGE_STYLES, ROLE_LABELS } from '../utils/constants';
import { extractErrorMessage, formatDate, getInitials } from '../utils/formatters';

export function TeamPage() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const isAdmin = currentUser?.role === 'admin';

  const loadTeam = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await getUsers();
      setUsers(list);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load team directory.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTeam();
  }, [loadTeam]);

  async function handleRoleChange(userId, nextRole) {
    setUpdatingId(userId);
    try {
      const updated = await updateUserRole(userId, nextRole);
      setUsers((prev) => prev.map((u) => (u._id === userId ? updated : u)));
      showToast(`Updated role to ${ROLE_LABELS[nextRole]}`);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleStatusToggle(targetUser) {
    setUpdatingId(targetUser._id);
    try {
      const updated = await updateUserStatus(targetUser._id, !targetUser.isActive);
      setUsers((prev) => prev.map((u) => (u._id === targetUser._id ? updated : u)));
      showToast(
        updated.isActive
          ? `${updated.name} reactivated`
          : `${updated.name} deactivated`
      );
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setUpdatingId(null);
    }
  }

  if (loading) return <Spinner label="Loading team members..." />;
  if (error) return <ErrorState message={error} onRetry={loadTeam} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Team Management</h1>
          <p className="text-sm text-slate-500">
            Directory of workspace members, roles, and access permissions
          </p>
        </div>
        {isAdmin && (
          <div className="inline-flex items-center gap-2 rounded-lg border border-purple-200 bg-purple-50 px-3 py-1.5 text-xs font-medium text-purple-700 self-start">
            <ShieldCheck className="w-4 h-4" />
            Admin Role Controls Enabled
          </div>
        )}
      </div>

      {users.length === 0 ? (
        <EmptyState icon={Users} title="No team members found" />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Member</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Joined</th>
                  {isAdmin && <th className="px-4 py-3 text-right">Admin Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {users.map((member) => {
                  const isSelf = String(member._id) === String(currentUser?._id);
                  return (
                    <tr key={member._id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
                            {getInitials(member.name)}
                          </div>
                          <div>
                            <p className="font-medium text-slate-900">
                              {member.name}
                              {isSelf && (
                                <span className="ml-1.5 text-xs text-slate-400">(You)</span>
                              )}
                            </p>
                            <p className="text-xs text-slate-500">{member.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        {isAdmin && !isSelf ? (
                          <select
                            aria-label={`Role for ${member.name}`}
                            disabled={updatingId === member._id}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none"
                            value={member.role}
                            onChange={(e) => handleRoleChange(member._id, e.target.value)}
                          >
                            <option value="member">Team Member</option>
                            <option value="manager">Project Manager</option>
                            <option value="admin">Admin</option>
                          </select>
                        ) : (
                          <Badge className={ROLE_BADGE_STYLES[member.role] || ''}>
                            {ROLE_LABELS[member.role] || member.role}
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge
                          className={
                            member.isActive
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }
                        >
                          {member.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">
                        {formatDate(member.createdAt)}
                      </td>
                      {isAdmin && (
                        <td className="px-4 py-3.5 text-right">
                          {!isSelf && (
                            <button
                              type="button"
                              disabled={updatingId === member._id}
                              onClick={() => handleStatusToggle(member)}
                              className="btn-secondary px-3 py-1 text-xs"
                            >
                              {member.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
