import api from './api';

export async function getActivities(params = {}) {
  const { data } = await api.get('/activities', { params });
  return { activities: data.data.activities, meta: data.meta };
}

export async function getProjectActivities(projectId, params = {}) {
  const { data } = await api.get(`/projects/${projectId}/activities`, { params });
  return { activities: data.data.activities, meta: data.meta };
}
