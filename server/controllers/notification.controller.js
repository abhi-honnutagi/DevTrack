import { getDeadlineNotifications } from '../services/notification.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getNotificationsHandler = asyncHandler(async (req, res) => {
  const notifications = await getDeadlineNotifications(req.user);
  return sendSuccess(res, 200, 'Notifications retrieved successfully', notifications);
});
