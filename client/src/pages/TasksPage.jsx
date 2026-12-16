import { useCallback, useEffect, useState } from 'react';
import { CheckSquare, Columns3, List, Plus, Search } from 'lucide-react';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { Pagination } from '../components/common/Pagination';
import { Spinner } from '../components/common/Spinner';
import { KanbanBoard } from '../components/tasks/KanbanBoard';
import { TaskDetailModal } from '../components/tasks/TaskDetailModal';
import { TaskListTable } from '../components/tasks/TaskListTable';
import { TaskModal } from '../components/tasks/TaskModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { getProjects } from '../services/projectService';
import {
  createTask,
  deleteTask,
  getTasks,
  updateTask,
  updateTaskStatus
} from '../services/taskService';
import { extractErrorMessage } from '../utils/formatters';

export function TasksPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [viewMode, setViewMode] = useState('list');
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [projectFilter, setProjectFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const canCreate = user?.role === 'admin' || user?.role === 'manager';

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const limit = viewMode === 'kanban' ? 50 : 10;
      const res = await getTasks({
        q: debouncedSearch,
        project: projectFilter,
        status: viewMode === 'kanban' ? 'all' : statusFilter,
        priority: priorityFilter,
        assignedTo: assigneeFilter,
        page: viewMode === 'kanban' ? 1 : page,
        limit
      });
      setTasks(res.tasks);
      setMeta(res.meta);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load tasks.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, projectFilter, statusFilter, priorityFilter, assigneeFilter, page, viewMode]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    getProjects({ limit: 50 })
      .then((res) => setProjects(res.projects))
      .catch(() => setProjects([]));
  }, []);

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
      setModalOpen(false);
      setEditingTask(null);
      await loadTasks();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(taskId, status) {
    try {
      const updated = await updateTaskStatus(taskId, status);
      setTasks((prev) => prev.map((t) => (t._id === taskId ? updated : t)));
      if (selectedTask && selectedTask._id === taskId) {
        setSelectedTask(updated);
      }
      showToast('Task status updated');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  }

  async function handleDeleteConfirm() {
    if (!deletingTask) return;
    setSubmitting(true);
    try {
      await deleteTask(deletingTask._id);
      showToast('Task deleted');
      setDeletingTask(null);
      await loadTasks();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Tasks & Kanban</h1>
          <p className="text-sm text-slate-500">
            Search, filter, update status, and collaborate via task comments
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                viewMode === 'list'
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              List
            </button>
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                viewMode === 'kanban'
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Columns3 className="w-3.5 h-3.5" />
              Kanban
            </button>
          </div>

          {canCreate && (
            <button
              type="button"
              onClick={() => {
                setEditingTask(null);
                setModalOpen(true);
              }}
              className="btn-primary"
              disabled={projects.length === 0}
            >
              <Plus className="w-4 h-4" />
              Create Task
            </button>
          )}
        </div>
      </div>

      <div className="card p-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search tasks by title or description..."
            className="input-field pl-9"
          />
        </div>

        <select
          className="input-field"
          value={projectFilter}
          onChange={(e) => {
            setProjectFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="all">All Projects</option>
          {projects.map((p) => (
            <option key={p._id} value={p._id}>
              {p.name}
            </option>
          ))}
        </select>

        <select
          className="input-field"
          value={priorityFilter}
          onChange={(e) => {
            setPriorityFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="all">All Priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <div className="flex gap-2">
          {viewMode === 'list' && (
            <select
              className="input-field"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Statuses</option>
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          )}
          <select
            className="input-field"
            value={assigneeFilter}
            onChange={(e) => {
              setAssigneeFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">Everyone</option>
            <option value="me">Assigned to me</option>
          </select>
        </div>
      </div>

      {loading ? (
        <Spinner label="Loading tasks..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadTasks} />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No matching tasks"
          description="Adjust your search filters or create a new task."
        />
      ) : viewMode === 'kanban' ? (
        <KanbanBoard
          tasks={tasks}
          currentUser={user}
          onStatusChange={handleStatusChange}
          onSelectTask={setSelectedTask}
        />
      ) : (
        <>
          <TaskListTable
            tasks={tasks}
            currentUser={user}
            onSelectTask={setSelectedTask}
            onStatusChange={handleStatusChange}
            onEditTask={(t) => {
              setEditingTask(t);
              setModalOpen(true);
            }}
            onDeleteTask={setDeletingTask}
          />
          <Pagination
            page={meta.page}
            totalPages={meta.totalPages}
            total={meta.total}
            onPageChange={setPage}
          />
        </>
      )}

      <TaskModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
        projects={projects}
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
        onConfirm={handleDeleteConfirm}
        title="Delete Task"
        description={`Are you sure you want to delete "${deletingTask?.title}"?`}
        loading={submitting}
      />
    </div>
  );
}
