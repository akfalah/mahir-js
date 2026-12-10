import z, { ZodType } from 'zod';

import { PaginationValidation } from './pagination.validation';

import {
  ModulePaginationRequest,
  ModuleSortBy,
  CreateModuleRequest,
  UpdateModuleRequest,
} from '../models/module.model';

const slug = z
  .string()
  .trim()
  .min(3)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    'Use lowercase letters, numbers, and hyphens',
  );

export class ModuleValidation {
  static readonly GET: ZodType<ModulePaginationRequest> = z.object({
    ...PaginationValidation.BaseSchema,
    sortBy: z
      .enum([
        'id',
        'slug',
        'title',
        'order',
        'createdAt',
      ] as const satisfies readonly ModuleSortBy[])
      .default('createdAt'),
    orderBy: z.enum(['asc', 'desc']).default('desc'),
    isPublished: z
      .enum(['true', 'false'])
      .transform((v) => v === 'true')
      .optional(),
  });

  static readonly CREATE = z.object({
    slug: slug,
    title: z.string().trim().min(3),
    description: z.string().trim().min(3),
    order: z.number().int().min(1),
    isPublished: z.boolean().optional(),
  }) satisfies ZodType<CreateModuleRequest>;

  static readonly UPDATE: ZodType<UpdateModuleRequest> =
    ModuleValidation.CREATE.partial();
}
