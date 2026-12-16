import { useCallback, useEffect, useState } from 'react';
import { FolderKanban, Plus, Search } from 'lucide-react';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { Pagination } from '../components/common/Pagination';
import { Spinner } from '../components/common/Spinner';
import { ProjectCard } from '../components/projects/ProjectCard';
import { ProjectModal } from '../components/projects/ProjectModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import {
  createProject,
  deleteProject,
  getProjects,
  updateProject
} from '../services/projectService';
import { getUsers } from '../services/userService';
import { extractErrorMessage } from '../utils/formatters';

export function ProjectsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [projects, setProjects] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingProject, setDeletingProject] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const canCreate = user?.role === 'admin' || user?.role === 'manager';

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getProjects({
        q: debouncedSearch,
        status: statusFilter,
        page,
        limit: 9
      });
      setProjects(res.projects);
      setMeta(res.meta);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load projects.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, page]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  useEffect(() => {
    if (canCreate) {
      getUsers()
        .then(setUsers)
        .catch(() => setUsers([]));
    }
  }, [canCreate]);

  async function handleSaveProject(payload) {
    setSubmitting(true);
    try {
      if (editingProject) {
        await updateProject(editingProject._id, payload);
        showToast('Project updated successfully');
      } else {
        await createProject(payload);
        showToast('Project created successfully');
      }
      setModalOpen(false);
      setEditingProject(null);
      await loadProjects();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteConfirm() {
    if (!deletingProject) return;
    setDeleting(true);
    try {
      await deleteProject(deletingProject._id);
      showToast(`Project "${deletingProject.name}" deleted`);
      setDeletingProject(null);
      await loadProjects();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Projects</h1>
          <p className="text-sm text-slate-500">
            Track milestones, deadlines, and assigned engineering squads
          </p>
        </div>

        {canCreate && (
          <button
            type="button"
            onClick={() => {
              setEditingProject(null);
              setModalOpen(true);
            }}
            className="btn-primary self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            Create Project
          </button>
        )}
      </div>

      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search projects by name or description..."
            className="input-field pl-9"
          />
        </div>
        <select
          className="input-field sm:w-48"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="all">All Statuses</option>
          <option value="planning">Planning</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {loading ? (
        <Spinner label="Loading projects..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadProjects} />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects found"
          description={
            canCreate
              ? 'Create your first project to begin assigning tasks and tracking progress.'
              : 'You have not been assigned to any projects yet.'
          }
          action={
            canCreate && (
              <button
                type="button"
                onClick={() => {
                  setEditingProject(null);
                  setModalOpen(true);
                }}
                className="btn-primary"
              >
                <Plus className="w-4 h-4" />
                Create Project
              </button>
            )
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => {
              const canManage =
                user?.role === 'admin' ||
                (user?.role === 'manager' &&
                  String(project.owner?._id || project.owner) === String(user?._id));
              return (
                <ProjectCard
                  key={project._id}
                  project={project}
                  canManage={canManage}
                  onEdit={(p) => {
                    setEditingProject(p);
                    setModalOpen(true);
                  }}
                  onDelete={setDeletingProject}
                />
              );
            })}
          </div>
          <Pagination
            page={meta.page}
            totalPages={meta.totalPages}
            total={meta.total}
            onPageChange={setPage}
          />
        </>
      )}

      <ProjectModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingProject(null);
        }}
        onSubmit={handleSaveProject}
        initialData={editingProject}
        users={users}
        submitting={submitting}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingProject)}
        onClose={() => setDeletingProject(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Project"
        description={`Are you sure you want to delete "${deletingProject?.name}"? All tasks, comments, and activity entries for this project will also be permanently removed.`}
        loading={deleting}
      />
    </div>
  );
}
