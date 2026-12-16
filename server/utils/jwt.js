import jwt from 'jsonwebtoken';
import env from '../config/env.js';

/**
 * Signs a JWT containing the user's ID and role.
 * @param {{ _id: string, role: string }} user
 * @returns {string}
 */
export function signToken(user) {
  return jwt.sign(
    {
      sub: String(user._id),
      role: user.role
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

/**
 * Verifies a JWT string and returns the decoded payload.
 * @param {string} token
 */
export function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret);
}

/**
 * Returns standard HTTP-only cookie options for JWT storage.
 */
export function getAuthCookieOptions() {
  const isProd = env.nodeEnv === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/'
  };
}

/**
 * Sets the JWT authentication cookie on the HTTP response.
 */
export function setAuthCookie(res, token) {
  res.cookie(env.cookieName, token, getAuthCookieOptions());
}

/**
 * Clears the JWT authentication cookie on logout.
 */
export function clearAuthCookie(res) {
  const isProd = env.nodeEnv === 'production';
  res.clearCookie(env.cookieName, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/'
  });
}
