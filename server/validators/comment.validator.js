import { z } from 'zod';
import { objectIdSchema } from './common.validator.js';

export const createCommentSchema = z.object({
  params: z.object({ id: objectIdSchema }),
  body: z.object({
    content: z
      .string({ required_error: 'Comment content is required' })
      .trim()
      .min(1, 'Comment cannot be empty')
      .max(1500, 'Comment cannot exceed 1500 characters')
  })
});
