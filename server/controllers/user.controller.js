import {
  listUsers,
  updateUserRole,
  updateUserStatus
} from '../services/user.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getUsers = asyncHandler(async (req, res) => {
  const users = await listUsers(req.user);
  return sendSuccess(res, 200, 'Users retrieved successfully', { users });
});

export const changeUserRole = asyncHandler(async (req, res) => {
  const user = await updateUserRole(req.params.id, req.body.role, req.user);
  return sendSuccess(res, 200, 'User role updated successfully', { user });
});

export const changeUserStatus = asyncHandler(async (req, res) => {
  const user = await updateUserStatus(req.params.id, req.body.isActive, req.user);
  return sendSuccess(res, 200, 'User status updated successfully', { user });
});
