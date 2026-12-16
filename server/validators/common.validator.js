import { z } from 'zod';

export const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const objectIdSchema = z
  .string({ required_error: 'ID is required' })
  .regex(objectIdRegex, 'Invalid identifier format');

export const idParamSchema = z.object({
  params: z.object({
    id: objectIdSchema
  })
});

export const paginationQuerySchema = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10)
};
