import dotenv from 'dotenv';

dotenv.config();

/**
 * Centralized application environment configuration.
 * Provides safe defaults for local development and tests while requiring
 * explicit secrets in production.
 */
const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongodbUri: process.env.MONGODB_URI || '',
  jwtSecret:
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === 'production'
      ? ''
      : 'devtrack_local_development_secret_change_in_production_32chars'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  cookieName: process.env.COOKIE_NAME || 'devtrack_token'
};

export function validateEnv() {
  if (env.nodeEnv === 'production') {
    if (!env.mongodbUri) {
      throw new Error('MONGODB_URI must be configured in production');
    }
    if (!env.jwtSecret || env.jwtSecret.length < 32) {
      throw new Error('JWT_SECRET must be at least 32 characters in production');
    }
  }
}

export default env;
