import Project from '../models/Project.js';
import { AppError } from './AppError.js';

/**
 * Checks whether a user ID belongs to a project's owner or members list.
 * @param {Object} project - Mongoose project document.
 * @param {string|import('mongoose').Types.ObjectId} userId
 * @returns {boolean}
 */
export function isUserInProject(project, userId) {
  const target = String(userId);
  if (String(project.owner?._id || project.owner) === target) {
    return true;
  }
  return (project.members || []).some((member) => String(member?._id || member) === target);
}

/**
 * Ensures the requesting user is allowed to view/access a project (admin, owner, or member).
 */
export function assertProjectAccess(project, user) {
  if (user.role === 'admin') return;
  if (!isUserInProject(project, user._id)) {
    throw new AppError('You do not have access to this project.', 403);
  }
}

/**
 * Ensures the requesting user is allowed to modify/delete a project (admin or project owner).
 */
export function assertProjectManageAccess(project, user) {
  if (user.role === 'admin') return;
  if (user.role !== 'manager' || String(project.owner?._id || project.owner) !== String(user._id)) {
    throw new AppError('Only an admin or the project owner can perform this action.', 403);
  }
}

/**
 * Returns a MongoDB filter object scoping queries to projects accessible by `user`.
 * Returns `{}` for admins (unrestricted).
 */
export async function getAccessibleProjectIds(user) {
  if (user.role === 'admin') return null;
  const projects = await Project.find({
    $or: [{ owner: user._id }, { members: user._id }]
  })
    .select('_id')
    .lean();
  return projects.map((p) => p._id);
}
