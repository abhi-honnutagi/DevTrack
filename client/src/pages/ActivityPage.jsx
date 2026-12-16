import { useCallback, useEffect, useState } from 'react';
import { Activity as ActivityIcon } from 'lucide-react';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { Pagination } from '../components/common/Pagination';
import { Spinner } from '../components/common/Spinner';
import { getActivities } from '../services/activityService';
import { extractErrorMessage, formatDate, formatRelativeTime, getInitials } from '../utils/formatters';

export function ActivityPage() {
  const [activities, setActivities] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadActivities = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getActivities({ page, limit: 15 });
      setActivities(res.activities);
      setMeta(res.meta);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load activity feed.'));
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Activity Timeline</h1>
        <p className="text-sm text-slate-500">
          Audit history of project updates, task assignments, status transitions, and discussions
        </p>
      </div>

      {loading ? (
        <Spinner label="Loading activity timeline..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadActivities} />
      ) : activities.length === 0 ? (
        <EmptyState
          icon={ActivityIcon}
          title="No activity recorded yet"
          description="Project and task updates will appear here automatically."
        />
      ) : (
        <div className="card p-5">
          <ol className="relative border-l border-slate-200 ml-3 space-y-6">
            {activities.map((item) => (
              <li key={item._id} className="ml-6">
                <span className="absolute -left-3 flex h-6 w-6 items-center justify-center rounded-full bg-brand-100 text-[10px] font-bold text-brand-700 ring-4 ring-white">
                  {getInitials(item.user?.name)}
                </span>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                  <p className="text-sm font-medium text-slate-900">{item.description}</p>
                  <span className="text-xs text-slate-400 shrink-0">
                    {formatRelativeTime(item.createdAt)} · {formatDate(item.createdAt)}
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600">
                    {item.action}
                  </span>
                  {item.project?.name && <span>Project: {item.project.name}</span>}
                  {item.task?.title && <span>· Task: {item.task.title}</span>}
                </div>
              </li>
            ))}
          </ol>

          <Pagination
            page={meta.page}
            totalPages={meta.totalPages}
            total={meta.total}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
