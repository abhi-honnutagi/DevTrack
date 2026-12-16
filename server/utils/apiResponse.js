/**
 * Sends a standardized JSON success response.
 * @param {import('express').Response} res
 * @param {number} statusCode
 * @param {string} message
 * @param {*} data
 * @param {Object|null} meta
 */
export function sendSuccess(res, statusCode = 200, message = 'Success', data = null, meta = null) {
  const payload = {
    success: true,
    message,
    data
  };
  if (meta) {
    payload.meta = meta;
  }
  return res.status(statusCode).json(payload);
}
