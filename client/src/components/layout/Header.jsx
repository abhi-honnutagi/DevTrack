import { LogOut, Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ROLE_BADGE_STYLES, ROLE_LABELS } from '../../utils/constants';
import { getInitials } from '../../utils/formatters';
import { Badge } from '../common/Badge';
import { NotificationBell } from './NotificationBell';

export function Header({ onMenuClick }) {
  const { user, logout } = useAuth();
  const { showToast } = useToast();

  async function handleLogout() {
    try {
      await logout();
      showToast('Signed out successfully');
    } catch {
      showToast('Signed out locally, but the server could not confirm logout.', 'error');
    }
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 backdrop-blur px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="hidden sm:block">
          <p className="text-xs text-slate-500">Welcome back,</p>
          <p className="text-sm font-semibold text-slate-900">{user?.name}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <NotificationBell />

        <div className="flex items-center gap-2.5 border-l border-slate-200 pl-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
            {getInitials(user?.name)}
          </div>
          <div className="hidden md:flex flex-col">
            <span className="text-xs font-semibold text-slate-800 leading-tight">
              {user?.name}
            </span>
            <Badge className={`mt-0.5 text-[10px] py-0 ${ROLE_BADGE_STYLES[user?.role] || ''}`}>
              {ROLE_LABELS[user?.role] || user?.role}
            </Badge>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="ml-1 rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 hover:text-rose-600 transition"
            title="Log out"
            aria-label="Log out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
