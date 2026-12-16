import { z } from 'zod';
import { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';
import { objectIdSchema, paginationQuerySchema } from './common.validator.js';

const dateStringSchema = z.coerce.date({
  invalid_type_error: 'Please provide a valid date'
});

export const createTaskSchema = z.object({
  body: z.object({
    title: z
      .string({ required_error: 'Task title is required' })
      .trim()
      .min(2, 'Task title must be at least 2 characters')
      .max(150, 'Task title cannot exceed 150 characters'),
    description: z.string().trim().max(3000).optional().default(''),
    project: objectIdSchema,
    assignedTo: objectIdSchema.nullable().optional().default(null),
    priority: z.enum(TASK_PRIORITIES).optional().default('medium'),
    status: z.enum(TASK_STATUSES).optional().default('todo'),
    dueDate: dateStringSchema
  })
});

export const updateTaskSchema = z.object({
  params: z.object({ id: objectIdSchema }),
  body: z
    .object({
      title: z.string().trim().min(2).max(150).optional(),
      description: z.string().trim().max(3000).optional(),
      assignedTo: objectIdSchema.nullable().optional(),
      priority: z.enum(TASK_PRIORITIES).optional(),
      status: z.enum(TASK_STATUSES).optional(),
      dueDate: dateStringSchema.optional()
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field is required to update the task'
    })
});

export const updateTaskStatusSchema = z.object({
  params: z.object({ id: objectIdSchema }),
  body: z.object({
    status: z.enum(TASK_STATUSES, {
      errorMap: () => ({ message: 'Status must be todo, in-progress, or completed' })
    })
  })
});

export const listTasksSchema = z.object({
  query: z.object({
    q: z.string().trim().optional().default(''),
    project: z.union([objectIdSchema, z.literal('all'), z.literal('')]).optional().default('all'),
    status: z.enum(['all', ...TASK_STATUSES]).optional().default('all'),
    priority: z.enum(['all', ...TASK_PRIORITIES]).optional().default('all'),
    assignedTo: z
      .union([objectIdSchema, z.literal('all'), z.literal('me'), z.literal('')])
      .optional()
      .default('all'),
    overdue: z.enum(['true', 'false']).optional(),
    ...paginationQuerySchema
  })
});
