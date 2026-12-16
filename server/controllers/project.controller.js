import {
  addProjectMember,
  createProject,
  deleteProject,
  getProjectById,
  listProjects,
  removeProjectMember,
  updateProject
} from '../services/project.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createProjectHandler = asyncHandler(async (req, res) => {
  const project = await createProject(req.body, req.user);
  return sendSuccess(res, 201, 'Project created successfully', { project });
});

export const getProjectsHandler = asyncHandler(async (req, res) => {
  const { items, meta } = await listProjects(req.user, req.query);
  return sendSuccess(res, 200, 'Projects retrieved successfully', { projects: items }, meta);
});

export const getProjectByIdHandler = asyncHandler(async (req, res) => {
  const project = await getProjectById(req.params.id, req.user);
  return sendSuccess(res, 200, 'Project retrieved successfully', { project });
});

export const updateProjectHandler = asyncHandler(async (req, res) => {
  const project = await updateProject(req.params.id, req.body, req.user);
  return sendSuccess(res, 200, 'Project updated successfully', { project });
});

export const deleteProjectHandler = asyncHandler(async (req, res) => {
  const result = await deleteProject(req.params.id, req.user);
  return sendSuccess(res, 200, 'Project deleted successfully', result);
});

export const addMemberHandler = asyncHandler(async (req, res) => {
  const project = await addProjectMember(req.params.id, req.body.userId, req.user);
  return sendSuccess(res, 200, 'Member added to project', { project });
});

export const removeMemberHandler = asyncHandler(async (req, res) => {
  const project = await removeProjectMember(req.params.id, req.params.userId, req.user);
  return sendSuccess(res, 200, 'Member removed from project', { project });
});
