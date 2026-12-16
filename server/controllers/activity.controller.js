import { listActivities } from '../services/activity.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getActivitiesHandler = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const { items, meta } = await listActivities(req.user, { page, limit });
  return sendSuccess(res, 200, 'Activities retrieved successfully', { activities: items }, meta);
});

export const getProjectActivitiesHandler = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const { items, meta } = await listActivities(req.user, {
    page,
    limit,
    projectId: req.params.id
  });
  return sendSuccess(
    res,
    200,
    'Project activities retrieved successfully',
    { activities: items },
    meta
  );
});
