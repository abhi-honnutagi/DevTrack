import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ErrorState } from '../components/common/ErrorState';
import { Spinner } from '../components/common/Spinner';
import { ProjectProgressChart } from '../components/dashboard/ProjectProgressChart';
import { RecentActivityList } from '../components/dashboard/RecentActivityList';
import { StatsGrid } from '../components/dashboard/StatsGrid';
import { TaskDistributionChart } from '../components/dashboard/TaskDistributionChart';
import { getActivities } from '../services/activityService';
import {
  getDashboardStats,
  getProjectProgress,
  getTaskDistribution
} from '../services/dashboardService';
import { getProjects } from '../services/projectService';
import { PROJECT_STATUS_LABELS, PROJECT_STATUS_STYLES } from '../utils/constants';
import { extractErrorMessage, formatDate } from '../utils/formatters';
import { Badge } from '../components/common/Badge';

export function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState(null);
  const [progress, setProgress] = useState([]);
  const [distribution, setDistribution] = useState(null);
  const [recentProjects, setRecentProjects] = useState([]);
  const [activities, setActivities] = useState([]);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, progressRes, distRes, projectsRes, activitiesRes] = await Promise.all([
        getDashboardStats(),
        getProjectProgress(),
        getTaskDistribution(),
        getProjects({ limit: 4 }),
        getActivities({ limit: 6 })
      ]);
      setStats(statsRes);
      setProgress(progressRes);
      setDistribution(distRes);
      setRecentProjects(projectsRes.projects);
      setActivities(activitiesRes.activities);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load dashboard analytics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) return <Spinner label="Loading workspace analytics..." />;
  if (error) return <ErrorState message={error} onRetry={loadDashboard} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500">
            Real-time overview of project health, task progress, and team activity
          </p>
        </div>
        <Link to="/tasks" className="btn-primary self-start sm:self-auto">
          Open Task Board
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {stats && <StatsGrid stats={stats} />}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ProjectProgressChart projects={progress} />
        </div>
        <div>
          <TaskDistributionChart distribution={distribution} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Recent Projects</h3>
              <p className="text-xs text-slate-500">Progress across your latest initiatives</p>
            </div>
            <Link to="/projects" className="text-xs font-medium text-brand-600 hover:text-brand-700">
              View all
            </Link>
          </div>

          {recentProjects.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">No projects found.</p>
          ) : (
            <div className="space-y-3">
              {recentProjects.map((project) => (
                <Link
                  key={project._id}
                  to={`/projects/${project._id}`}
                  className="block rounded-xl border border-slate-200/80 p-3.5 hover:border-slate-300 hover:bg-slate-50/50 transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">{project.name}</span>
                    <Badge className={PROJECT_STATUS_STYLES[project.status] || ''}>
                      {PROJECT_STATUS_LABELS[project.status] || project.status}
                    </Badge>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500">
                    <span>
                      {project.taskStats?.completedTasks ?? 0}/{project.taskStats?.totalTasks ?? 0}{' '}
                      tasks completed
                    </span>
                    <span>Due {formatDate(project.deadline)}</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-brand-600"
                      style={{ width: `${project.taskStats?.progress ?? 0}%` }}
                    />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <RecentActivityList activities={activities} />
      </div>
    </div>
  );
}
