import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { signToken } from '../utils/jwt.js';

/**
 * Registers a new user account. Public registration always assigns the "member" role
 * so privilege escalation via client payloads is prevented.
 */
export async function registerUser({ name, email, password }) {
  const existing = await User.findOne({ email }).lean();
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const user = await User.create({
    name,
    email,
    password,
    role: 'member'
  });

  const token = signToken(user);
  return { user: user.toJSON(), token };
}

/**
 * Authenticates an existing user by email and password.
 */
export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (!user.isActive) {
    throw new AppError('Your account has been deactivated. Contact an administrator.', 403);
  }

  const isValid = await user.comparePassword(password);
  if (!isValid) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signToken(user);
  return { user: user.toJSON(), token };
}
