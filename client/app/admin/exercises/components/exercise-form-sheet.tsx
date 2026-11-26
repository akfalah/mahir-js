'use client';

import { useState } from 'react';

import { Exercise, Material, SyntaxRules } from '@/types';

import { useFetch } from '@/hooks/use-fetch';

import { pickChanged } from '@/lib/helpers/changed-fields';
import { SLUG_PATTERN, slugify } from '@/lib/helpers/slugify';

import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Spinner } from '@/components/ui/spinner';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';

import { PublicCodeEditor } from '@/components/shared/public-code-editor';
import { PublicFieldError } from '@/components/shared/public-field-error';
import {
  PublicFilterSelect,
  Item,
} from '@/components/shared/public-filter-select';
import AdminSyntaxRulesSelect from '@/components/shared/admin-syntax-rules-select';

export type ExerciseFormValues = {
  materialId: number;
  slug: string;
  title: string;
  description: string;
  functionName: string;
  parameterNames: string[];
  starterCode: string;
  hint: string;
  syntaxRules: SyntaxRules;
  order: number;
  isPublished: boolean;
};

const IDENTIFIER = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

function ExerciseForm({
  exercise,
  materials,
  onSubmit,
  onClose,
}: {
  exercise: Exercise | null;
  materials: Material[];
  onSubmit: (payload: Partial<ExerciseFormValues>) => Promise<void>;
  onClose: () => void;
}) {
  const isEdit = exercise !== null;

  const [materialId, setMaterialId] = useState<string | null>(
    exercise ? String(exercise.materialId) : null,
  );
  const [title, setTitle] = useState(exercise?.title ?? '');
  const [slug, setSlug] = useState(exercise?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(isEdit); // edit never auto-changes the slug
  const [description, setDescription] = useState(exercise?.description ?? '');
  const [functionName, setFunctionName] = useState(
    exercise?.functionName ?? '',
  );
  const [params, setParams] = useState(
    (exercise?.parameterNames ?? []).join(', '),
  );
  const [starterCode, setStarterCode] = useState(exercise?.starterCode ?? '');
  const [hint, setHint] = useState(exercise?.hint ?? '');
  const [syntaxRules, setSyntaxRules] = useState<SyntaxRules>(
    exercise?.syntaxRules ?? {},
  );
  const [order, setOrder] = useState(exercise ? String(exercise.order) : '');
  const [isPublished, setIsPublished] = useState(
    exercise?.isPublished ?? false,
  );
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  // the next free order in the chosen material (create only)
  const { pagination } = useFetch<Exercise[]>(
    '/exercises',
    { materialId, limit: 1 },
    { enabled: !isEdit && materialId !== null },
  );
  const suggestedOrder = (pagination?.total ?? 0) + 1;
  const orderNumber = order.trim() === '' ? suggestedOrder : Number(order);

  const parameterNames = params
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean);

  const errors = {
    materialId: materialId === null ? 'Choose a material' : null,
    title: title.trim() === '' ? 'Title is required' : null,
    slug: SLUG_PATTERN.test(slug)
      ? null
      : 'Use lowercase letters, numbers and hyphens, e.g. check-adult',
    description: description.trim() === '' ? 'Description is required' : null,
    functionName: IDENTIFIER.test(functionName.trim())
      ? null
      : 'Use a valid JavaScript name, e.g. checkAdult',
    parameterNames:
      parameterNames.length === 0
        ? 'Add at least one parameter'
        : !parameterNames.every((name) => IDENTIFIER.test(name))
          ? 'Each parameter must be a valid JavaScript name'
          : new Set(parameterNames).size !== parameterNames.length
            ? 'Parameter names must be unique'
            : null,
    order:
      Number.isInteger(orderNumber) && orderNumber >= 1
        ? null
        : 'Order must be a whole number, 1 or more',
  };

  const hasErrors = Object.values(errors).some(Boolean);

  const materialItems: Item[] = [
    { label: 'Select a material', value: null },
    ...materials.map((item) => ({
      label: `${item.module?.title ?? 'Module'} › ${item.title}`,
      value: String(item.id),
    })),
  ];

  const handleTitleChange = (value: string) => {
    setTitle(value);

    if (!slugTouched) setSlug(slugify(value));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);

    if (hasErrors) return;

    const values: ExerciseFormValues = {
      materialId: Number(materialId),
      slug,
      title: title.trim(),
      description: description.trim(),
      functionName: functionName.trim(),
      parameterNames,
      starterCode,
      hint: hint.trim(),
      syntaxRules,
      order: orderNumber,
      isPublished,
    };

    // edit: send only what changed (and never the material)
    const payload = exercise
      ? pickChanged(exercise, values, ['materialId'])
      : {
          ...values,
          hint: values.hint || undefined,
          starterCode: values.starterCode || undefined,
        };

    if (exercise && Object.keys(payload).length === 0) {
      onClose(); // nothing changed
      return;
    }

    setSaving(true);

    try {
      await onSubmit(payload);
      onClose();
    } catch {
      // the hook already showed the error toast: keep the sheet open
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className='flex-1 min-h-0 flex flex-col overflow-y-auto'
    >
      <SheetHeader className='border-b pr-12 text-left'>
        <SheetTitle>{isEdit ? 'Edit Exercise' : 'New Exercise'}</SheetTitle>

        <SheetDescription>
          {isEdit
            ? 'Change the details of this exercise.'
            : 'Add a new coding exercise to a material.'}
        </SheetDescription>
      </SheetHeader>

      <div className='p-4 flex-1 flex flex-col gap-y-5 overflow-y-auto'>
        <Field>
          <FieldLabel>Material</FieldLabel>

          {isEdit ? (
            <>
              <Input
                value={exercise.material?.title ?? ''}
                disabled
              />

              <p className='text-xs text-muted-foreground'>
                An exercise can&apos;t be moved to another material.
              </p>
            </>
          ) : (
            <>
              <PublicFilterSelect
                title='Material'
                items={materialItems}
                value={materialId}
                onChange={setMaterialId}
              />

              <PublicFieldError message={submitted && errors.materialId} />
            </>
          )}
        </Field>

        <Field>
          <FieldLabel htmlFor='exercise-title'>Title</FieldLabel>

          <Input
            id='exercise-title'
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            aria-invalid={submitted && !!errors.title}
          />

          <PublicFieldError message={submitted && errors.title} />
        </Field>

        <Field>
          <FieldLabel htmlFor='exercise-slug'>Slug</FieldLabel>

          <Input
            id='exercise-slug'
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value);
            }}
            aria-invalid={submitted && !!errors.slug}
          />

          <PublicFieldError message={submitted && errors.slug} />

          <p className='text-xs text-muted-foreground'>
            Must be unique across all exercises
            {isEdit && ', and changing it changes the exercise’s URL'}.
          </p>
        </Field>

        <Field>
          <FieldLabel htmlFor='exercise-description'>Description</FieldLabel>

          <Textarea
            id='exercise-description'
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            aria-invalid={submitted && !!errors.description}
          />

          <PublicFieldError message={submitted && errors.description} />
        </Field>

        <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
          <Field>
            <FieldLabel htmlFor='exercise-function'>Function name</FieldLabel>

            <Input
              id='exercise-function'
              value={functionName}
              onChange={(e) => setFunctionName(e.target.value)}
              placeholder='checkAdult'
              className='font-mono'
              aria-invalid={submitted && !!errors.functionName}
            />

            <PublicFieldError message={submitted && errors.functionName} />
          </Field>

          <Field>
            <FieldLabel htmlFor='exercise-params'>Parameters</FieldLabel>

            <Input
              id='exercise-params'
              value={params}
              onChange={(e) => setParams(e.target.value)}
              placeholder='a, b'
              className='font-mono'
              aria-invalid={submitted && !!errors.parameterNames}
            />

            <PublicFieldError message={submitted && errors.parameterNames} />

            <p className='text-xs text-muted-foreground'>
              Separate with commas. Test case inputs follow this order.
            </p>
          </Field>
        </div>

        <Field>
          <FieldLabel>Starter code</FieldLabel>

          <PublicCodeEditor
            value={starterCode}
            onChange={setStarterCode}
            height='220px'
          />

          <p className='text-xs text-muted-foreground'>
            Write only the function body: the grader adds the function name and
            parameters.
          </p>
        </Field>

        <Field>
          <FieldLabel htmlFor='exercise-hint'>Hint (optional)</FieldLabel>

          <Textarea
            id='exercise-hint'
            value={hint}
            onChange={(e) => setHint(e.target.value)}
            rows={2}
          />
        </Field>

        <Field>
          <FieldLabel>Syntax rules</FieldLabel>

          <AdminSyntaxRulesSelect
            value={syntaxRules}
            onChange={setSyntaxRules}
          />
        </Field>

        <p className='text-xs text-muted-foreground'>
          Choose a preset to require or forbid syntax in submitted code.
        </p>

        <Field>
          <FieldLabel htmlFor='exercise-order'>Order</FieldLabel>

          <Input
            id='exercise-order'
            type={'number'}
            min={1}
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            placeholder={materialId ? String(suggestedOrder) : undefined}
            aria-invalid={submitted && !!errors.order}
          />

          <PublicFieldError message={submitted && errors.order} />

          {!isEdit && materialId && (
            <p className='text-xs text-muted-foreground'>
              Leave empty to put it last in this material (order{' '}
              {suggestedOrder}).
            </p>
          )}
        </Field>

        <div className='flex items-center justify-between gap-x-4 rounded-lg border p-3'>
          <div className='flex flex-col'>
            <label
              htmlFor='exercise-published'
              className='text-sm font-medium'
            >
              Published
            </label>

            <p className='text-xs text-muted-foreground'>
              Students only see published exercises.
            </p>
          </div>

          <Switch
            id='exercise-published'
            checked={isPublished}
            onCheckedChange={setIsPublished}
          />
        </div>
      </div>

      <SheetFooter className='flex-row justify-end border-t'>
        <Button
          variant={'outline'}
          onClick={onClose}
          disabled={saving}
        >
          Cancel
        </Button>

        <Button
          type={'submit'}
          disabled={saving}
        >
          {saving && <Spinner />}
          {isEdit ? 'Save Changes' : 'Create Exercise'}
        </Button>
      </SheetFooter>
    </form>
  );
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  formKey: number;
  exercise: Exercise | null; // null = create
  materials: Material[];
  onSubmit: (payload: Partial<ExerciseFormValues>) => Promise<void>;
};

export function ExerciseFormSheet({
  open,
  onOpenChange,
  formKey,
  exercise,
  materials,
  onSubmit,
}: Props) {
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
    >
      <SheetContent
        side={'right'}
        showCloseButton={false}
        className='w-full gap-0 p-0 sm:max-w-md'
      >
        <ExerciseForm
          key={formKey}
          exercise={exercise}
          materials={materials}
          onSubmit={onSubmit}
          onClose={() => onOpenChange(false)}
        />
      </SheetContent>
    </Sheet>
  );
}
