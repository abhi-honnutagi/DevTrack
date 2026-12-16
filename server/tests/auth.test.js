import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../app.js';
import User from '../models/User.js';
import { createUserWithRole } from './helpers.js';

describe('Authentication & RBAC APIs', () => {
  it('registers a new user with hashed password and defaults role to member', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Alice Dev',
      email: 'alice@devtrack.io',
      password: 'Password@123',
      role: 'admin' // should be ignored by backend
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('alice@devtrack.io');
    expect(res.body.data.user.role).toBe('member');
    expect(res.body.data.user.password).toBeUndefined();
    expect(res.body.data.token).toBeTruthy();

    const dbUser = await User.findOne({ email: 'alice@devtrack.io' }).select('+password');
    expect(dbUser.password).not.toBe('Password@123');
  });

  it('rejects registration with an existing email', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Bob',
      email: 'bob@devtrack.io',
      password: 'Password@123'
    });

    const dupRes = await request(app).post('/api/auth/register').send({
      name: 'Bob Duplicate',
      email: 'bob@devtrack.io',
      password: 'Password@123'
    });

    expect(dupRes.status).toBe(409);
    expect(dupRes.body.success).toBe(false);
  });

  it('rejects login with incorrect password', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Carol',
      email: 'carol@devtrack.io',
      password: 'Password@123'
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'carol@devtrack.io',
      password: 'WrongPassword'
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('returns 401 when accessing protected routes without authentication', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);

    const projRes = await request(app).get('/api/projects');
    expect(projRes.status).toBe(401);
  });

  it('returns 403 when a member attempts an admin action', async () => {
    const member = await createUserWithRole({
      name: 'Member User',
      email: 'member@devtrack.io',
      role: 'member'
    });
    const other = await createUserWithRole({
      name: 'Other User',
      email: 'other@devtrack.io',
      role: 'member'
    });

    const res = await request(app)
      .patch(`/api/users/${other.user._id}/role`)
      .set('Authorization', `Bearer ${member.token}`)
      .send({ role: 'manager' });

    expect(res.status).toBe(403);
  });

  it('allows admin to update another user role', async () => {
    const admin = await createUserWithRole({
      name: 'Admin User',
      email: 'admin@devtrack.io',
      role: 'admin'
    });
    const member = await createUserWithRole({
      name: 'Promoted User',
      email: 'promo@devtrack.io',
      role: 'member'
    });

    const res = await request(app)
      .patch(`/api/users/${member.user._id}/role`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ role: 'manager' });

    expect(res.status).toBe(200);
    expect(res.body.data.user.role).toBe('manager');
  });
});
