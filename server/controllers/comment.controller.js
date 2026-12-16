import { addTaskComment, listTaskComments } from '../services/comment.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const addCommentHandler = asyncHandler(async (req, res) => {
  const comment = await addTaskComment(req.params.id, req.body.content, req.user);
  return sendSuccess(res, 201, 'Comment added successfully', { comment });
});

export const getCommentsHandler = asyncHandler(async (req, res) => {
  const comments = await listTaskComments(req.params.id, req.user);
  return sendSuccess(res, 200, 'Comments retrieved successfully', { comments });
});
