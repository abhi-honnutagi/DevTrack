import request from 'supertest';
import app from '../app.js';
import User from '../models/User.js';

export async function createUserWithRole({ name, email, password = 'Password@123', role = 'member' }) {
  const user = await User.create({ name, email, password, role });
  const loginRes = await request(app).post('/api/auth/login').send({ email, password });
  return {
    user,
    token: loginRes.body.data.token
  };
}
