import z, { ZodType } from 'zod';

import { PaginationValidation } from './pagination.validation';

import {
  CreateMaterialRequest,
  MaterialPaginationRequest,
  MaterialSortBy,
  UpdateMaterialRequest,
} from '../models/material.model';

const slug = z
  .string()
  .trim()
  .min(3)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    'Use lowercase letters, numbers, and hyphens',
  );

export class MaterialValidation {
  static readonly GET: ZodType<MaterialPaginationRequest> = z.object({
    ...PaginationValidation.BaseSchema,
    sortBy: z
      .enum([
        'id',
        'moduleId',
        'title',
        'order',
        'createdAt',
      ] as const satisfies readonly MaterialSortBy[])
      .default('createdAt'),
    orderBy: z.enum(['asc', 'desc']).default('desc'),
    moduleId: z.coerce.number().min(1).optional(),
    isPublished: z
      .enum(['true', 'false'])
      .transform((v) => v === 'true')
      .optional(),
  });

  static readonly CREATE = z.object({
    moduleId: z.number().int().min(1),
    slug: slug,
    title: z.string().trim().min(3),
    description: z.string().trim().min(3),
    content: z.string().trim().min(3),
    order: z.number().int().min(1),
    isPublished: z.boolean().optional(),
  }) satisfies ZodType<CreateMaterialRequest>;

  static readonly UPDATE: ZodType<UpdateMaterialRequest> =
    MaterialValidation.CREATE.partial();
}
