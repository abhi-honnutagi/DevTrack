import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../app.js';
import { createUserWithRole } from './helpers.js';

describe('Tasks, Search, Comments, Activity & Dashboard APIs', () => {
  it('validates missing task title and rejects assignment to non-project member', async () => {
    const manager = await createUserWithRole({
      name: 'Manager',
      email: 'tmgr@devtrack.io',
      role: 'manager'
    });
    const projectMember = await createUserWithRole({
      name: 'InProject',
      email: 'inproj@devtrack.io',
      role: 'member'
    });
    const outsider = await createUserWithRole({
      name: 'Outsider',
      email: 'outsider@devtrack.io',
      role: 'member'
    });

    const projRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${manager.token}`)
      .send({
        name: 'API Platform',
        members: [String(projectMember.user._id)],
        deadline: new Date(Date.now() + 10 * 86400000).toISOString()
      });
    const projectId = projRes.body.data.project._id;

    const missingTitle = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${manager.token}`)
      .send({
        project: projectId,
        dueDate: new Date(Date.now() + 86400000).toISOString()
      });
    expect(missingTitle.status).toBe(400);

    const invalidAssignee = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${manager.token}`)
      .send({
        title: 'Build Auth Module',
        project: projectId,
        assignedTo: String(outsider.user._id),
        dueDate: new Date(Date.now() + 86400000).toISOString()
      });
    expect(invalidAssignee.status).toBe(400);
    expect(invalidAssignee.body.message).toMatch(/not a member/i);
  });

  it('supports task lifecycle, search, comments, activity logs, notifications, and dashboard stats', async () => {
    const manager = await createUserWithRole({
      name: 'Priya Manager',
      email: 'priya@devtrack.io',
      role: 'manager'
    });
    const member = await createUserWithRole({
      name: 'Rohan Dev',
      email: 'rohan@devtrack.io',
      role: 'member'
    });

    const projRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${manager.token}`)
      .send({
        name: 'Analytics Engine',
        members: [String(member.user._id)],
        deadline: new Date(Date.now() + 10 * 86400000).toISOString()
      });
    const projectId = projRes.body.data.project._id;

    const task1Res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${manager.token}`)
      .send({
        title: 'Build Recharts Dashboard',
        description: 'Render completion bar chart',
        project: projectId,
        assignedTo: String(member.user._id),
        priority: 'high',
        dueDate: new Date(Date.now() + 12 * 3600 * 1000).toISOString()
      });
    expect(task1Res.status).toBe(201);
    const task1Id = task1Res.body.data.task._id;

    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${manager.token}`)
      .send({
        title: 'Overdue Security Audit',
        project: projectId,
        assignedTo: String(member.user._id),
        priority: 'medium',
        dueDate: new Date(Date.now() - 48 * 3600 * 1000).toISOString()
      });

    // Assigned member updates task status
    const statusRes = await request(app)
      .patch(`/api/tasks/${task1Id}/status`)
      .set('Authorization', `Bearer ${member.token}`)
      .send({ status: 'completed' });
    expect(statusRes.status).toBe(200);
    expect(statusRes.body.data.task.status).toBe('completed');

    // Search tasks by keyword
    const searchRes = await request(app)
      .get('/api/tasks?q=Recharts')
      .set('Authorization', `Bearer ${member.token}`);
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data.tasks).toHaveLength(1);
    expect(searchRes.body.data.tasks[0].title).toBe('Build Recharts Dashboard');

    // Comments workflow
    const commentPost = await request(app)
      .post(`/api/tasks/${task1Id}/comments`)
      .set('Authorization', `Bearer ${member.token}`)
      .send({ content: 'Chart implementation verified.' });
    expect(commentPost.status).toBe(201);

    const commentsGet = await request(app)
      .get(`/api/tasks/${task1Id}/comments`)
      .set('Authorization', `Bearer ${manager.token}`);
    expect(commentsGet.status).toBe(200);
    expect(commentsGet.body.data.comments).toHaveLength(1);

    // Dashboard analytics reflect real database state
    const statsRes = await request(app)
      .get('/api/dashboard/stats')
      .set('Authorization', `Bearer ${manager.token}`);
    expect(statsRes.status).toBe(200);
    expect(statsRes.body.data).toMatchObject({
      totalProjects: 1,
      totalTasks: 2,
      completedTasks: 1,
      pendingTasks: 1,
      overdueTasks: 1,
      completionPercentage: 50
    });

    const progressRes = await request(app)
      .get('/api/dashboard/project-progress')
      .set('Authorization', `Bearer ${manager.token}`);
    expect(progressRes.status).toBe(200);
    expect(progressRes.body.data.projects[0].progress).toBe(50);

    const distRes = await request(app)
      .get('/api/dashboard/task-distribution')
      .set('Authorization', `Bearer ${manager.token}`);
    expect(distRes.status).toBe(200);
    expect(distRes.body.data.byStatus).toHaveLength(3);

    // Activities logged automatically
    const actRes = await request(app)
      .get('/api/activities')
      .set('Authorization', `Bearer ${manager.token}`);
    expect(actRes.status).toBe(200);
    expect(actRes.body.data.activities.length).toBeGreaterThanOrEqual(4);

    // Deadline notifications
    const notifRes = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${member.token}`);
    expect(notifRes.status).toBe(200);
    expect(notifRes.body.data.unreadCount).toBeGreaterThanOrEqual(1);
  });
});
