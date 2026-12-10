import z, { ZodType } from 'zod';

import { PaginationValidation } from './pagination.validation';

import {
  CreateExerciseRequest,
  ExerciseSortBy,
  ExercisePaginationRequest,
  UpdateExerciseRequest,
} from '../models/exercise.model';

import { ALLOWED_SYNTAX_RULE_NODES } from '../constants/syntax-rules.constant';

const slug = z
  .string()
  .trim()
  .min(3)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    'Use lowercase letters, numbers, and hyphens',
  );

const astNode = z.enum(ALLOWED_SYNTAX_RULE_NODES as [string, ...string[]]);

const syntaxRulesSchema = z
  .object({
    required: z.array(astNode),
    forbidden: z.array(astNode),
  })
  .refine((rules) => rules.required.length > 0 && rules.forbidden.length > 0, {
    message:
      'syntaxRules must have at least one required rule and one forbidden rule',
  })
  .refine(
    (rules) => !rules.required.some((node) => rules.forbidden.includes(node)),
    { message: 'A node cannot be both required and forbidden' },
  );

const identifier = z
  .string()
  .regex(/^[A-Za-z_$][A-Za-z0-9_$]*$/, 'Must be a valid JavaScript identifier');

export class ExerciseValidation {
  static readonly GET: ZodType<ExercisePaginationRequest> = z.object({
    ...PaginationValidation.BaseSchema,
    sortBy: z
      .enum([
        'id',
        'materialId',
        'title',
        'order',
        'createdAt',
      ] as const satisfies readonly ExerciseSortBy[])
      .default('createdAt'),
    orderBy: z.enum(['asc', 'desc']).default('desc'),
    materialId: z.coerce.number().min(1).optional(),
    isPublished: z
      .enum(['true', 'false'])
      .transform((v) => v === 'true')
      .optional(),
  });

  static readonly CREATE = z.object({
    materialId: z.number().int().min(1),
    slug: slug,
    title: z.string().trim().min(3),
    description: z.string().trim().min(3),
    order: z.number().int().min(1),
    hint: z.string().trim().min(1).optional(),
    starterCode: z.string().trim().min(1).optional(),
    syntaxRules: syntaxRulesSchema,
    parameterNames: z.array(identifier).optional(),
    functionName: identifier.min(1).optional(),
    isPublished: z.boolean().optional(),
  }) satisfies ZodType<CreateExerciseRequest>;

  static readonly UPDATE: ZodType<UpdateExerciseRequest> =
    ExerciseValidation.CREATE.partial();
}
