import api, { setStoredToken } from './api';

export async function registerRequest(payload) {
  const { data } = await api.post('/auth/register', payload);
  setStoredToken(data.data.token);
  return data.data;
}

export async function loginRequest(payload) {
  const { data } = await api.post('/auth/login', payload);
  setStoredToken(data.data.token);
  return data.data;
}

export async function logoutRequest() {
  try {
    await api.post('/auth/logout');
  } finally {
    setStoredToken(null);
  }
}

export async function getMeRequest() {
  const { data } = await api.get('/auth/me');
  return data.data.user;
}
