import { z } from 'zod';
import { USER_ROLES } from '../models/User.js';
import { objectIdSchema } from './common.validator.js';

export const updateRoleSchema = z.object({
  params: z.object({ id: objectIdSchema }),
  body: z.object({
    role: z.enum(USER_ROLES, {
      errorMap: () => ({ message: 'Role must be admin, manager, or member' })
    })
  })
});

export const updateUserStatusSchema = z.object({
  params: z.object({ id: objectIdSchema }),
  body: z.object({
    isActive: z.boolean({ required_error: 'isActive boolean is required' })
  })
});
