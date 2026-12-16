import { loginUser, registerUser } from '../services/auth.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { clearAuthCookie, setAuthCookie } from '../utils/jwt.js';

export const register = asyncHandler(async (req, res) => {
  const { user, token } = await registerUser(req.body);
  setAuthCookie(res, token);
  return sendSuccess(res, 201, 'Account created successfully', { user, token });
});

export const login = asyncHandler(async (req, res) => {
  const { user, token } = await loginUser(req.body);
  setAuthCookie(res, token);
  return sendSuccess(res, 200, 'Logged in successfully', { user, token });
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  return sendSuccess(res, 200, 'Logged out successfully', null);
});

export const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, 200, 'Current user retrieved', { user: req.user });
});
