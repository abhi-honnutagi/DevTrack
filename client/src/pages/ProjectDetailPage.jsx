import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Plus, Users } from 'lucide-react';
import { Badge } from '../components/common/Badge';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { Spinner } from '../components/common/Spinner';
import { RecentActivityList } from '../components/dashboard/RecentActivityList';
import { ProjectMembersModal } from '../components/projects/ProjectMembersModal';
import { TaskDetailModal } from '../components/tasks/TaskDetailModal';
import { TaskListTable } from '../components/tasks/TaskListTable';
import { TaskModal } from '../components/tasks/TaskModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getProjectActivities } from '../services/activityService';
import {
  addProjectMember,
  getProjectById,
  removeProjectMember
} from '../services/projectService';
import {
  createTask,
  deleteTask,
  getTasks,
  updateTask,
  updateTaskStatus
} from '../services/taskService';
import { getUsers } from '../services/userService';
import { PROJECT_STATUS_LABELS, PROJECT_STATUS_STYLES } from '../utils/constants';
import { extractErrorMessage, formatDate, getInitials } from '../utils/formatters';

export function ProjectDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [activities, setActivities] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [membersModalOpen, setMembersModalOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadProjectData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [projRes, tasksRes, actRes] = await Promise.all([
        getProjectById(id),
        getTasks({ project: id, limit: 50 }),
        getProjectActivities(id, { limit: 10 })
      ]);
      setProject(projRes);
      setTasks(tasksRes.tasks);
      setActivities(actRes.activities);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load project details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProjectData();
  }, [loadProjectData]);

  const canManage =
    project &&
    (user?.role === 'admin' ||
      (user?.role === 'manager' &&
        String(project.owner?._id || project.owner) === String(user?._id)));

  useEffect(() => {
    if (canManage) {
      getUsers()
        .then(setAllUsers)
        .catch(() => setAllUsers([]));
    }
  }, [canManage]);

  async function handleAddMember(userId) {
    try {
      const updated = await addProjectMember(project._id, userId);
      setProject(updated);
      showToast('Member added to project');
      await loadProjectData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  }

  async function handleRemoveMember(userId) {
    try {
      const updated = await removeProjectMember(project._id, userId);
      setProject(updated);
      showToast('Member removed from project');
      await loadProjectData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  }

  async function handleSaveTask(payload) {
    setSubmitting(true);
    try {
      if (editingTask) {
        await updateTask(editingTask._id, payload);
        showToast('Task updated');
      } else {
        await createTask(payload);
        showToast('Task created');
      }
      setTaskModalOpen(false);
      setEditingTask(null);
      await loadProjectData();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(taskId, status) {
    try {
      const updated = await updateTaskStatus(taskId, status);
      if (selectedTask && selectedTask._id === taskId) {
        setSelectedTask(updated);
      }
      showToast('Task status updated');
      await loadProjectData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  }

  async function handleDeleteTaskConfirm() {
    if (!deletingTask) return;
    setSubmitting(true);
    try {
      await deleteTask(deletingTask._id);
      showToast('Task deleted');
      setDeletingTask(null);
      await loadProjectData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <Spinner label="Loading project..." />;
  if (error) return <ErrorState message={error} onRetry={loadProjectData} />;
  if (!project) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Projects
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{project.name}</h1>
            <Badge className={PROJECT_STATUS_STYLES[project.status] || ''}>
              {PROJECT_STATUS_LABELS[project.status] || project.status}
            </Badge>
          </div>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            {project.description || 'No project description provided.'}
          </p>
        </div>

        {canManage && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMembersModalOpen(true)}
              className="btn-secondary"
            >
              <Users className="w-4 h-4" />
              Manage Members
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingTask(null);
                setTaskModalOpen(true);
              }}
              className="btn-primary"
            >
              <Plus className="w-4 h-4" />
              Add Task
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="card p-4">
          <p className="text-xs text-slate-500">Progress</p>
          <p className="mt-1 text-xl font-bold text-slate-900">
            {project.taskStats?.progress ?? 0}%
          </p>
          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-brand-600"
              style={{ width: `${project.taskStats?.progress ?? 0}%` }}
            />
          </div>
        </div>
        <div className="card p-4">
          <p className="text-xs text-slate-500">Tasks</p>
          <p className="mt-1 text-xl font-bold text-slate-900">
            {project.taskStats?.completedTasks ?? 0}/{project.taskStats?.totalTasks ?? 0}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {project.taskStats?.overdueTasks ?? 0} overdue
          </p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-slate-500 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" /> Deadline
          </p>
          <p className="mt-1 text-base font-semibold text-slate-900">
            {formatDate(project.deadline)}
          </p>
          <p className="mt-1 text-xs text-slate-400">Owner: {project.owner?.name}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-slate-500 mb-2">
            Members ({project.members?.length ?? 0})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {(project.members || []).map((member) => (
              <span
                key={member._id}
                title={member.name}
                className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
              >
                <span className="font-semibold text-brand-700">{getInitials(member.name)}</span>
                <span>{member.name.split(' ')[0]}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Project Tasks ({tasks.length})</h2>
        {tasks.length === 0 ? (
          <EmptyState
            title="No tasks in this project yet"
            description={
              canManage
                ? 'Create a task and assign it to a project member.'
                : 'Tasks assigned to this project will appear here.'
            }
          />
        ) : (
          <TaskListTable
            tasks={tasks}
            currentUser={user}
            onSelectTask={setSelectedTask}
            onStatusChange={handleStatusChange}
            onEditTask={(t) => {
              setEditingTask(t);
              setTaskModalOpen(true);
            }}
            onDeleteTask={setDeletingTask}
          />
        )}
      </div>

      <RecentActivityList activities={activities} />

      <ProjectMembersModal
        isOpen={membersModalOpen}
        onClose={() => setMembersModalOpen(false)}
        project={project}
        allUsers={allUsers}
        onAddMember={handleAddMember}
        onRemoveMember={handleRemoveMember}
      />

      <TaskModal
        isOpen={taskModalOpen}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
        projects={[project]}
        defaultProjectId={project._id}
        initialData={editingTask}
        submitting={submitting}
      />

      <TaskDetailModal
        task={selectedTask}
        isOpen={Boolean(selectedTask)}
        onClose={() => setSelectedTask(null)}
        onStatusChange={handleStatusChange}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingTask)}
        onClose={() => setDeletingTask(null)}
        onConfirm={handleDeleteTaskConfirm}
        title="Delete Task"
        description={`Delete task "${deletingTask?.title}"? This action cannot be undone.`}
        loading={submitting}
      />
    </div>
  );
}
