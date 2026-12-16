import { Link } from 'react-router-dom';
import { Calendar, Edit2, Trash2, Users } from 'lucide-react';
import { PROJECT_STATUS_LABELS, PROJECT_STATUS_STYLES } from '../../utils/constants';
import { formatDate, getInitials } from '../../utils/formatters';
import { Badge } from '../common/Badge';

export function ProjectCard({ project, canManage, onEdit, onDelete }) {
  const progress = project.taskStats?.progress ?? 0;
  const totalTasks = project.taskStats?.totalTasks ?? 0;
  const completedTasks = project.taskStats?.completedTasks ?? 0;

  return (
    <div className="card flex flex-col justify-between p-5 hover:border-slate-300 transition">
      <div>
        <div className="flex items-start justify-between gap-2">
          <Badge className={PROJECT_STATUS_STYLES[project.status] || ''}>
            {PROJECT_STATUS_LABELS[project.status] || project.status}
          </Badge>
          {canManage && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onEdit(project)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                title="Edit project"
                aria-label={`Edit ${project.name}`}
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(project)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                title="Delete project"
                aria-label={`Delete ${project.name}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <Link
          to={`/projects/${project._id}`}
          className="mt-3 block text-base font-semibold text-slate-900 hover:text-brand-600 transition"
        >
          {project.name}
        </Link>
        <p className="mt-1.5 text-sm text-slate-500 line-clamp-2 min-h-[40px]">
          {project.description || 'No description provided.'}
        </p>

        <div className="mt-4">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-medium text-slate-600">
              Progress ({completedTasks}/{totalTasks} tasks)
            </span>
            <span className="font-semibold text-slate-800">{progress}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-brand-600 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5 text-slate-400" />
          <div className="flex -space-x-1.5">
            {(project.members || []).slice(0, 4).map((member) => (
              <span
                key={member._id}
                title={member.name}
                className="inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-brand-100 text-[10px] font-semibold text-brand-700"
              >
                {getInitials(member.name)}
              </span>
            ))}
            {(project.members || []).length > 4 && (
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-slate-100 text-[10px] font-semibold text-slate-600">
                +{project.members.length - 4}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 text-slate-500">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span>Due {formatDate(project.deadline)}</span>
        </div>
      </div>
    </div>
  );
}
