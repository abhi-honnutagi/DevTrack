import api from './api';

export async function getDashboardStats() {
  const { data } = await api.get('/dashboard/stats');
  return data.data;
}

export async function getProjectProgress() {
  const { data } = await api.get('/dashboard/project-progress');
  return data.data.projects;
}

export async function getTaskDistribution() {
  const { data } = await api.get('/dashboard/task-distribution');
  return data.data;
}
