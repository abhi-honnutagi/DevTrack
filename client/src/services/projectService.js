import api from './api';

export async function getProjects(params = {}) {
  const { data } = await api.get('/projects', { params });
  return { projects: data.data.projects, meta: data.meta };
}

export async function getProjectById(id) {
  const { data } = await api.get(`/projects/${id}`);
  return data.data.project;
}

export async function createProject(payload) {
  const { data } = await api.post('/projects', payload);
  return data.data.project;
}

export async function updateProject(id, payload) {
  const { data } = await api.put(`/projects/${id}`, payload);
  return data.data.project;
}

export async function deleteProject(id) {
  const { data } = await api.delete(`/projects/${id}`);
  return data.data;
}

export async function addProjectMember(projectId, userId) {
  const { data } = await api.post(`/projects/${projectId}/members`, { userId });
  return data.data.project;
}

export async function removeProjectMember(projectId, userId) {
  const { data } = await api.delete(`/projects/${projectId}/members/${userId}`);
  return data.data.project;
}
