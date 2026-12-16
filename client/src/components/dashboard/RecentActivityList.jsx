import { Activity as ActivityIcon } from 'lucide-react';
import { formatRelativeTime, getInitials } from '../../utils/formatters';

export function RecentActivityList({ activities }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Recent Activity</h3>
          <p className="text-xs text-slate-500">Latest workspace events and status updates</p>
        </div>
        <ActivityIcon className="w-4 h-4 text-slate-400" />
      </div>

      {activities.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-400">No activity logged yet.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {activities.map((item) => (
            <li key={item._id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                {getInitials(item.user?.name)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-slate-800">{item.description}</p>
                <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-400">
                  {item.project?.name && <span>{item.project.name}</span>}
                  <span>·</span>
                  <span>{formatRelativeTime(item.createdAt)}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
