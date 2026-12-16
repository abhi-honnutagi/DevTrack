import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

export function ProjectProgressChart({ projects }) {
  return (
    <div className="card p-5">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-slate-900">Project Completion Progress</h3>
        <p className="text-xs text-slate-500">Completion percentage across active and recent projects</p>
      </div>

      {projects.length === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-slate-400">
          No project data available yet.
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={projects} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12, fill: '#64748b' }}
                tickLine={false}
                axisLine={{ stroke: '#e2e8f0' }}
                tickFormatter={(val) => (val.length > 14 ? `${val.slice(0, 14)}…` : val)}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fontSize: 12, fill: '#64748b' }}
                tickLine={false}
                axisLine={false}
                unit="%"
              />
              <Tooltip
                formatter={(value) => [`${value}%`, 'Completion']}
                contentStyle={{
                  borderRadius: '0.75rem',
                  borderColor: '#e2e8f0',
                  fontSize: '12px'
                }}
              />
              <Bar dataKey="progress" fill="#4f46e5" radius={[6, 6, 0, 0]} maxBarSize={44} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
