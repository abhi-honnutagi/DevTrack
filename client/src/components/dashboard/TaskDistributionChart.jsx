import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const STATUS_COLORS = {
  todo: '#94a3b8',
  'in-progress': '#3b82f6',
  completed: '#10b981'
};

export function TaskDistributionChart({ distribution }) {
  const data = (distribution?.byStatus || []).filter((item) => item.value > 0);
  const priorityData = distribution?.byPriority || [];

  return (
    <div className="card p-5 flex flex-col justify-between">
      <div className="mb-2">
        <h3 className="text-base font-semibold text-slate-900">Task Status Breakdown</h3>
        <p className="text-xs text-slate-500">Current task workflow & priority summary</p>
      </div>

      {data.length === 0 ? (
        <div className="flex h-52 items-center justify-center text-sm text-slate-400">
          No tasks created yet.
        </div>
      ) : (
        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={48}
                outerRadius={74}
                paddingAngle={3}
              >
                {data.map((entry) => (
                  <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || '#6366f1'} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: '0.75rem',
                  borderColor: '#e2e8f0',
                  fontSize: '12px'
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3">
        {priorityData.map((p) => (
          <div key={p.priority} className="rounded-lg bg-slate-50 px-3 py-2 text-center">
            <p className="text-[11px] font-medium text-slate-500">{p.name} Priority</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">{p.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
