import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TasksPage } from '../pages/TasksPage';

const { mockUseAuth, mockUseToast, mockGetProjects, mockGetTasks } = vi.hoisted(() => ({
  mockUseAuth: vi.fn(),
  mockUseToast: vi.fn(),
  mockGetProjects: vi.fn(),
  mockGetTasks: vi.fn()
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: mockUseAuth
}));

vi.mock('../context/ToastContext', () => ({
  useToast: mockUseToast
}));

vi.mock('../services/projectService', () => ({
  getProjects: mockGetProjects
}));

vi.mock('../services/taskService', () => ({
  createTask: vi.fn(),
  deleteTask: vi.fn(),
  getTasks: mockGetTasks,
  updateTask: vi.fn(),
  updateTaskStatus: vi.fn()
}));

describe('TasksPage data loading', () => {
  beforeEach(() => {
    mockUseAuth.mockReturnValue({ user: { _id: 'user-1', role: 'member' } });
    mockUseToast.mockReturnValue({ showToast: vi.fn() });
    mockGetProjects.mockReset().mockResolvedValue({ projects: [] });
    mockGetTasks.mockReset();
  });

  it('shows a load error instead of the empty state and retries successfully', async () => {
    mockGetTasks
      .mockRejectedValueOnce({
        response: { data: { message: 'Tasks could not be loaded.' } }
      })
      .mockResolvedValueOnce({
        tasks: [
          {
            _id: 'task-1',
            title: 'Recovered task',
            status: 'todo',
            priority: 'medium',
            dueDate: '2030-01-01T00:00:00.000Z',
            project: { _id: 'project-1', name: 'DevTrack', owner: 'manager-1' },
            assignedTo: null
          }
        ],
        meta: { page: 1, totalPages: 1, total: 1 }
      });

    render(<TasksPage />);

    expect(await screen.findByText('Tasks could not be loaded.')).toBeInTheDocument();
    expect(screen.queryByText('No matching tasks')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /retry/i }));

    await waitFor(() => expect(mockGetTasks).toHaveBeenCalledTimes(2));
    expect(await screen.findByText('Recovered task')).toBeInTheDocument();
    expect(screen.queryByText('Tasks could not be loaded.')).not.toBeInTheDocument();
    expect(screen.queryByText('No matching tasks')).not.toBeInTheDocument();
  });
});
