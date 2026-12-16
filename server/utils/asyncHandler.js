/**
 * Wraps an async Express route handler and forwards rejected promises to Express error middleware.
 * @param {Function} fn - Async controller function (req, res, next).
 */
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
