/**
 * Operational application error carrying an HTTP status code and optional validation details.
 */
export class AppError extends Error {
  /**
   * @param {string} message - Human-readable error description.
   * @param {number} statusCode - HTTP status code (e.g. 400, 401, 403, 404, 409).
   * @param {Array|Object|null} details - Optional structured validation/field details.
   */
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}
