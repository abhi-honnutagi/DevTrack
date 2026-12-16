import api from './api';

export async function getUsers() {
  const { data } = await api.get('/users');
  return data.data.users;
}

export async function updateUserRole(userId, role) {
  const { data } = await api.patch(`/users/${userId}/role`, { role });
  return data.data.user;
}

export async function updateUserStatus(userId, isActive) {
  const { data } = await api.patch(`/users/${userId}/status`, { isActive });
  return data.data.user;
}
