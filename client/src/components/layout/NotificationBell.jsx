import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, AlertTriangle, Clock } from 'lucide-react';
import { getNotifications } from '../../services/notificationService';
import { formatDate } from '../../utils/formatters';

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState({ items: [], unreadCount: 0 });
  const containerRef = useRef(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await getNotifications();
        if (active) setData(res);
      } catch {
        // Keep silent if notifications endpoint fails transiently
      }
    }
    load();
    const interval = setInterval(load, 60000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition"
        aria-label="Deadline notifications"
      >
        <Bell className="w-5 h-5" />
        {data.unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-semibold text-white">
            {data.unreadCount > 9 ? '9+' : data.unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white shadow-xl z-40">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <h3 className="text-sm font-semibold text-slate-900">Deadline Reminders</h3>
            <span className="text-xs text-slate-500">{data.unreadCount} active</span>
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {data.items.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-slate-500">
                All deadlines are on track. No overdue or imminent tasks.
              </div>
            ) : (
              data.items.map((item) => (
                <Link
                  key={item.id}
                  to={item.projectId ? `/projects/${item.projectId}` : '/tasks'}
                  onClick={() => setOpen(false)}
                  className="flex items-start gap-3 px-4 py-3 hover:bg-slate-50 transition"
                >
                  {item.severity === 'overdue' ? (
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  ) : (
                    <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-slate-900 truncate">{item.message}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {item.projectName} · Due {formatDate(item.dueDate)}
                    </p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
