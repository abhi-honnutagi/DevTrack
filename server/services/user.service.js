import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';

/**
 * Lists users ordered by creation date. Non-admin users only see active accounts.
 */
export async function listUsers(requestingUser) {
  const filter = requestingUser.role === 'admin' ? {} : { isActive: true };
  return User.find(filter).select('-password').sort({ createdAt: -1 }).lean();
}

/**
 * Updates a user's RBAC role (Admin only).
 */
export async function updateUserRole(targetUserId, role, actingAdmin) {
  if (String(targetUserId) === String(actingAdmin._id) && role !== 'admin') {
    throw new AppError('Admins cannot demote their own account.', 400);
  }

  const user = await User.findByIdAndUpdate(
    targetUserId,
    { role },
    { new: true, runValidators: true }
  ).select('-password');

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  return user;
}

/**
 * Activates or deactivates a user account (Admin only).
 */
export async function updateUserStatus(targetUserId, isActive, actingAdmin) {
  if (String(targetUserId) === String(actingAdmin._id) && !isActive) {
    throw new AppError('Admins cannot deactivate their own account.', 400);
  }

  const user = await User.findByIdAndUpdate(
    targetUserId,
    { isActive },
    { new: true, runValidators: true }
  ).select('-password');

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  return user;
}
