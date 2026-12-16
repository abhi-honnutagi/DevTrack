import {
  getDashboardStats,
  getProjectProgress,
  getTaskDistribution
} from '../services/dashboard.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getStatsHandler = asyncHandler(async (req, res) => {
  const stats = await getDashboardStats(req.user);
  return sendSuccess(res, 200, 'Dashboard stats retrieved', stats);
});

export const getProjectProgressHandler = asyncHandler(async (req, res) => {
  const progress = await getProjectProgress(req.user);
  return sendSuccess(res, 200, 'Project progress retrieved', { projects: progress });
});

export const getTaskDistributionHandler = asyncHandler(async (req, res) => {
  const distribution = await getTaskDistribution(req.user);
  return sendSuccess(res, 200, 'Task distribution retrieved', distribution);
});
