import z, { ZodType } from 'zod';

import { PaginationValidation } from './pagination.validation';

import {
  CreateTestCaseRequest,
  TestCasePaginationRequest,
  TestCaseSortBy,
  UpdateTestCaseRequest,
} from '../models/test-case.model';

export class TestCaseValidation {
  static readonly GET: ZodType<TestCasePaginationRequest> = z.object({
    ...PaginationValidation.BaseSchema,
    sortBy: z
      .enum([
        'id',
        'exerciseId',
        'isPublished',
        'order',
        'createdAt',
      ] as const satisfies readonly TestCaseSortBy[])
      .default('createdAt'),
    orderBy: z.enum(['asc', 'desc']).default('desc'),
    exerciseId: z.coerce.number().min(1).optional(),
    isPublished: z
      .enum(['true', 'false'])
      .transform((v) => v === 'true')
      .optional(),
  });

  static readonly CREATE = z.object({
    exerciseId: z.number().int().min(1),
    description: z.string().trim().min(3),
    input: z.record(z.string().trim(), z.unknown()),
    expected: z.record(z.string().trim(), z.unknown()),
    order: z.number().int().min(1),
    isPublished: z.boolean().optional(),
  }) satisfies ZodType<CreateTestCaseRequest>;

  static readonly UPDATE: ZodType<UpdateTestCaseRequest> =
    TestCaseValidation.CREATE.partial();
}
