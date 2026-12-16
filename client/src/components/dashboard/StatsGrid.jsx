import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FolderKanban,
  ListChecks,
  TrendingUp
} from 'lucide-react';

export function StatsGrid({ stats }) {
  const cards = [
    {
      label: 'Total Projects',
      value: stats.totalProjects,
      sub: `${stats.activeProjects} active · ${stats.completedProjects} completed`,
      icon: FolderKanban,
      tone: 'bg-indigo-50 text-indigo-600'
    },
    {
      label: 'Total Tasks',
      value: stats.totalTasks,
      sub: `${stats.pendingTasks} pending`,
      icon: ListChecks,
      tone: 'bg-sky-50 text-sky-600'
    },
    {
      label: 'Completed Tasks',
      value: stats.completedTasks,
      sub: `${stats.completionPercentage}% overall completion`,
      icon: CheckCircle2,
      tone: 'bg-emerald-50 text-emerald-600'
    },
    {
      label: 'Overdue Tasks',
      value: stats.overdueTasks,
      sub: stats.overdueTasks > 0 ? 'Needs immediate attention' : 'All tasks on schedule',
      icon: stats.overdueTasks > 0 ? AlertCircle : Clock,
      tone: stats.overdueTasks > 0 ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 text-slate-600'
    }
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.label} className="card p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                  {card.label}
                </p>
                <p className="mt-2 text-2xl font-bold text-slate-900">{card.value}</p>
              </div>
              <div className={`rounded-xl p-2.5 ${card.tone}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
              <TrendingUp className="w-3.5 h-3.5 text-slate-400" />
              <span>{card.sub}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
