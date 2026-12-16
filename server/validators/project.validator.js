import { z } from 'zod';
import { PROJECT_STATUSES } from '../models/Project.js';
import { objectIdSchema, paginationQuerySchema } from './common.validator.js';

const dateStringSchema = z.coerce.date({
  invalid_type_error: 'Please provide a valid date'
});

export const createProjectSchema = z.object({
  body: z.object({
    name: z
      .string({ required_error: 'Project name is required' })
      .trim()
      .min(2, 'Project name must be at least 2 characters')
      .max(120, 'Project name cannot exceed 120 characters'),
    description: z.string().trim().max(2000).optional().default(''),
    members: z.array(objectIdSchema).optional().default([]),
    status: z.enum(PROJECT_STATUSES).optional().default('active'),
    startDate: dateStringSchema.optional(),
    deadline: dateStringSchema
  })
});

export const updateProjectSchema = z.object({
  params: z.object({ id: objectIdSchema }),
  body: z
    .object({
      name: z.string().trim().min(2).max(120).optional(),
      description: z.string().trim().max(2000).optional(),
      members: z.array(objectIdSchema).optional(),
      status: z.enum(PROJECT_STATUSES).optional(),
      startDate: dateStringSchema.optional(),
      deadline: dateStringSchema.optional()
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field is required to update the project'
    })
});

export const listProjectsSchema = z.object({
  query: z.object({
    q: z.string().trim().optional().default(''),
    status: z.enum(['all', ...PROJECT_STATUSES]).optional().default('all'),
    ...paginationQuerySchema
  })
});

export const addMemberSchema = z.object({
  params: z.object({ id: objectIdSchema }),
  body: z.object({
    userId: objectIdSchema
  })
});

export const removeMemberSchema = z.object({
  params: z.object({
    id: objectIdSchema,
    userId: objectIdSchema
  })
});
