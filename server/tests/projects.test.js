import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../app.js';
import { createUserWithRole } from './helpers.js';

describe('Projects API', () => {
  it('allows manager to create a project and blocks team members from creating projects', async () => {
    const manager = await createUserWithRole({
      name: 'Manager',
      email: 'mgr@devtrack.io',
      role: 'manager'
    });
    const member = await createUserWithRole({
      name: 'Member',
      email: 'dev@devtrack.io',
      role: 'member'
    });

    const forbidden = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${member.token}`)
      .send({
        name: 'Unauthorized Project',
        deadline: new Date(Date.now() + 86400000).toISOString()
      });

    expect(forbidden.status).toBe(403);

    const created = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${manager.token}`)
      .send({
        name: 'Cloud Engine',
        description: 'Core platform delivery',
        members: [String(member.user._id)],
        deadline: new Date(Date.now() + 7 * 86400000).toISOString()
      });

    expect(created.status).toBe(201);
    expect(created.body.data.project.name).toBe('Cloud Engine');
    expect(created.body.data.project.members).toHaveLength(2);
  });

  it('rejects unauthorized project deletion and allows admin deletion', async () => {
    const admin = await createUserWithRole({
      name: 'Admin',
      email: 'admin2@devtrack.io',
      role: 'admin'
    });
    const manager1 = await createUserWithRole({
      name: 'Manager 1',
      email: 'mgr1@devtrack.io',
      role: 'manager'
    });
    const manager2 = await createUserWithRole({
      name: 'Manager 2',
      email: 'mgr2@devtrack.io',
      role: 'manager'
    });

    const createRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${manager1.token}`)
      .send({
        name: 'Manager 1 Project',
        deadline: new Date(Date.now() + 7 * 86400000).toISOString()
      });

    const projectId = createRes.body.data.project._id;

    const unauthDelete = await request(app)
      .delete(`/api/projects/${projectId}`)
      .set('Authorization', `Bearer ${manager2.token}`);
    expect(unauthDelete.status).toBe(403);

    const adminDelete = await request(app)
      .delete(`/api/projects/${projectId}`)
      .set('Authorization', `Bearer ${admin.token}`);
    expect(adminDelete.status).toBe(200);
  });

  it('supports adding and removing project members', async () => {
    const manager = await createUserWithRole({
      name: 'Manager',
      email: 'mgr3@devtrack.io',
      role: 'manager'
    });
    const dev = await createUserWithRole({
      name: 'Dev',
      email: 'dev3@devtrack.io',
      role: 'member'
    });

    const projRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${manager.token}`)
      .send({
        name: 'Member Ops',
        deadline: new Date(Date.now() + 5 * 86400000).toISOString()
      });
    const projectId = projRes.body.data.project._id;

    const addRes = await request(app)
      .post(`/api/projects/${projectId}/members`)
      .set('Authorization', `Bearer ${manager.token}`)
      .send({ userId: String(dev.user._id) });
    expect(addRes.status).toBe(200);
    expect(addRes.body.data.project.members).toHaveLength(2);

    const removeRes = await request(app)
      .delete(`/api/projects/${projectId}/members/${dev.user._id}`)
      .set('Authorization', `Bearer ${manager.token}`);
    expect(removeRes.status).toBe(200);
    expect(removeRes.body.data.project.members).toHaveLength(1);
  });
});
