import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { StatsGrid } from '../components/dashboard/StatsGrid';
import { KanbanBoard } from '../components/tasks/KanbanBoard';
import { TaskListTable } from '../components/tasks/TaskListTable';

describe('Dashboard & Task Components', () => {
  it('renders KPI stats accurately in StatsGrid', () => {
    render(
      <StatsGrid
        stats={{
          totalProjects: 4,
          activeProjects: 3,
          completedProjects: 1,
          totalTasks: 12,
          pendingTasks: 5,
          completedTasks: 7,
          overdueTasks: 2,
          completionPercentage: 58
        }}
      />
    );

    expect(screen.getByText('Total Projects')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('58% overall completion')).toBeInTheDocument();
  });

  it('groups tasks into Kanban columns', () => {
    const tasks = [
      {
        _id: 't1',
        title: 'Design API',
        status: 'todo',
        priority: 'high',
        dueDate: new Date(Date.now() + 86400000).toISOString(),
        project: { _id: 'p1', name: 'Core', owner: 'u1' },
        assignedTo: { _id: 'u2', name: 'Rohan Dev' }
      },
      {
        _id: 't2',
        title: 'Write Tests',
        status: 'completed',
        priority: 'low',
        dueDate: new Date(Date.now() + 86400000).toISOString(),
        project: { _id: 'p1', name: 'Core', owner: 'u1' },
        assignedTo: { _id: 'u2', name: 'Rohan Dev' }
      }
    ];

    render(
      <KanbanBoard
        tasks={tasks}
        currentUser={{ _id: 'u1', role: 'manager' }}
        onStatusChange={vi.fn()}
        onSelectTask={vi.fn()}
      />
    );

    expect(screen.getByText('To Do')).toBeInTheDocument();
    expect(screen.getByText('In Progress')).toBeInTheDocument();
    expect(screen.getByText('Completed')).toBeInTheDocument();
    expect(screen.getByText('Design API')).toBeInTheDocument();
    expect(screen.getByText('Write Tests')).toBeInTheDocument();
  });

  it('triggers status change from TaskListTable for assigned member', async () => {
    const onStatusChange = vi.fn();
    const tasks = [
      {
        _id: 't1',
        title: 'Implement Search',
        status: 'todo',
        priority: 'medium',
        dueDate: new Date(Date.now() + 86400000).toISOString(),
        project: { _id: 'p1', name: 'DevTrack', owner: 'mgr1' },
        assignedTo: { _id: 'dev1', name: 'Rohan' }
      }
    ];

    render(
      <TaskListTable
        tasks={tasks}
        currentUser={{ _id: 'dev1', role: 'member' }}
        onSelectTask={vi.fn()}
        onStatusChange={onStatusChange}
        onEditTask={vi.fn()}
        onDeleteTask={vi.fn()}
      />
    );

    const user = userEvent.setup();
    const select = screen.getByLabelText('Status for Implement Search');
    await user.selectOptions(select, 'in-progress');

    expect(onStatusChange).toHaveBeenCalledWith('t1', 'in-progress');
  });
});
