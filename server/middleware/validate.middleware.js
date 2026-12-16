import { AppError } from '../utils/AppError.js';

/**
 * Validates request body, query, and params against a Zod schema.
 * Writes parsed & sanitized values back onto `req`.
 * @param {import('zod').ZodSchema} schema
 */
export function validate(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params
    });

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.filter((part) => part !== 'body' && part !== 'query' && part !== 'params').join('.') || 'request',
        message: issue.message
      }));
      return next(new AppError(details[0]?.message || 'Validation failed', 400, details));
    }

    if (result.data.body !== undefined) req.body = result.data.body;
    if (result.data.query !== undefined) req.query = result.data.query;
    if (result.data.params !== undefined) req.params = result.data.params;
    return next();
  };
}
