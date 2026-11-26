'use client';

import { useState } from 'react';

import { useFetch } from '@/hooks/use-fetch';

import { pickChanged } from '@/lib/helpers/changed-fields';

import { Exercise, TestCase } from '@/types';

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

import { PublicFieldError } from '@/components/shared/public-field-error';
import {
  Item,
  PublicFilterSelect,
} from '@/components/shared/public-filter-select';

export type TestCaseFormValues = {
  exerciseId: number;
  description: string;
  input: Record<string, unknown>;
  expected: { result: unknown };
  order: number;
  isPublished: boolean;
};

type ParseResult = { ok: true; value: unknown } | { ok: false; error: string };

function parseJson(text: string): ParseResult {
  if (text.trim() === '') return { ok: false, error: 'This value is required' };

  try {
    return { ok: true, value: JSON.parse(text) };
  } catch {
    return {
      ok: false,
      error: 'Not valid JSON. Text needs quotes, like "Adult".',
    };
  }
}

function TestCaseForm({
  testCase,
  exercises,
  defaultExerciseId,
  onSubmit,
  onClose,
}: {
  testCase: TestCase | null;
  exercises: Exercise[];
  defaultExerciseId: number | null;
  onSubmit: (payload: Partial<TestCaseFormValues>) => Promise<void>;
  onClose: () => void;
}) {
  const isEdit = testCase !== null;

  const [exerciseId, setExerciseId] = useState<string | null>(
    testCase
      ? String(testCase.exerciseId)
      : defaultExerciseId
        ? String(defaultExerciseId)
        : null,
  );
  const [description, setDescription] = useState(testCase?.description ?? '');
  const [inputs, setInputs] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      Object.entries(testCase?.input ?? {}).map(([key, value]) => [
        key,
        JSON.stringify(value) ?? '',
      ]),
    ),
  );
  const [expected, setExpected] = useState(
    testCase ? (JSON.stringify(testCase.expected.result) ?? '') : '',
  );
  const [order, setOrder] = useState(testCase ? String(testCase.order) : '');
  const [isPublished, setIsPublished] = useState(testCase?.isPublished ?? true);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  const exercise = exercises.find((item) => String(item.id) === exerciseId);
  const names = exercise?.parameterNames ?? [];

  // the next free order in the chosen exercise (create only)
  const { pagination } = useFetch<TestCase[]>(
    '/test-cases',
    { exerciseId, limit: 1 },
    { enabled: !isEdit && exerciseId !== null },
  );
  const suggestedOrder = (pagination?.total ?? 0) + 1;
  const orderNumber = order.trim() === '' ? suggestedOrder : Number(order);

  const parsedInputs = names.map((name) => ({
    name,
    result: parseJson(inputs[name] ?? ''),
  }));
  const parsedExpected = parseJson(expected);

  const errors = {
    exerciseId: exerciseId === null ? 'Choose an exercise' : null,
    description: description.trim() === '' ? 'Description is required' : null,
    parameters:
      exercise && names.length === 0
        ? 'This exercise has no parameters yet. Edit the exercise first.'
        : null,
    order:
      Number.isInteger(orderNumber) && orderNumber >= 1
        ? null
        : 'Order must be a whole number, 1 or more',
  };

  const hasErrors =
    Object.values(errors).some(Boolean) ||
    parsedInputs.some((item) => !item.result.ok) ||
    !parsedExpected.ok;

  const exerciseItems: Item[] = [
    { label: 'Select an exercise', value: null },
    ...exercises.map((item) => ({
      label: `${item.material?.title ?? 'Material'} › ${item.title}`,
      value: String(item.id),
    })),
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);

    if (hasErrors) return;

    const values: TestCaseFormValues = {
      exerciseId: Number(exerciseId),
      description: description.trim(),
      input: Object.fromEntries(
        parsedInputs.map(({ name, result }) => [
          name,
          result.ok ? result.value : null,
        ]),
      ),
      expected: { result: parsedExpected.ok ? parsedExpected.value : null },
      order: orderNumber,
      isPublished,
    };

    // edit: send only what changed (and never the exercise)
    const payload = testCase
      ? pickChanged(testCase, values, ['exerciseId'])
      : values;

    if (testCase && Object.keys(payload).length === 0) {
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

  const callPreview = exercise
    ? `${exercise.functionName}(${names
        .map((name) => inputs[name]?.trim() || '?')
        .join(', ')})`
    : null;

  return (
    <form
      onSubmit={handleSubmit}
      className='flex-1 min-h-0 flex flex-col overflow-y-auto'
    >
      <SheetHeader className='border-b pr-12 text-left'>
        <SheetTitle>{isEdit ? 'Edit Test Case' : 'New Test Case'}</SheetTitle>

        <SheetDescription>
          {isEdit
            ? 'Change this test case.'
            : 'Add a test case used to grade an exercise.'}
        </SheetDescription>
      </SheetHeader>

      <div className='p-4 flex-1 flex flex-col gap-y-5 overflow-y-auto'>
        <Field>
          <FieldLabel>Exercise</FieldLabel>

          {isEdit ? (
            <>
              <Input
                value={testCase.exercise?.title ?? ''}
                disabled
              />

              <p className='text-xs text-muted-foreground'>
                A test case can&apos;t be moved to another exercise.
              </p>
            </>
          ) : (
            <>
              <PublicFilterSelect
                title='Exercise'
                items={exerciseItems}
                value={exerciseId}
                onChange={setExerciseId}
              />

              <PublicFieldError message={submitted && errors.exerciseId} />
            </>
          )}
        </Field>

        <Field>
          <FieldLabel htmlFor='testcase-description'>Description</FieldLabel>

          <Textarea
            id='testcase-description'
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            aria-invalid={submitted && !!errors.description}
          />

          <PublicFieldError message={submitted && errors.description} />

          <p className='text-xs text-muted-foreground'>
            Shown to students. Backticks make monospace text, e.g.{' '}
            <code>{'Should return `true` for `age 17`'}</code>.
          </p>
        </Field>

        {exercise && (
          <div className='flex flex-col gap-y-4 rounded-lg border p-4'>
            <p className='text-sm font-medium'>Input</p>

            <PublicFieldError message={submitted && errors.parameters} />

            {parsedInputs.map(({ name, result }) => (
              <Field key={name}>
                <FieldLabel htmlFor={`testcase-input-${name}`}>
                  <code>{name}</code>
                </FieldLabel>

                <Input
                  id={`testcase-input-${name}`}
                  value={inputs[name] ?? ''}
                  onChange={(e) =>
                    setInputs((prev) => ({ ...prev, [name]: e.target.value }))
                  }
                  placeholder='17'
                  className='font-mono'
                  aria-invalid={submitted && !result.ok}
                />

                <PublicFieldError
                  message={submitted && !result.ok && result.error}
                />
              </Field>
            ))}

            <Field>
              <FieldLabel htmlFor='testcase-expected'>
                Expected result
              </FieldLabel>

              <Input
                id='testcase-expected'
                value={expected}
                onChange={(e) => setExpected(e.target.value)}
                placeholder='true'
                className='font-mono'
                aria-invalid={submitted && !parsedExpected.ok}
              />

              <PublicFieldError
                message={
                  submitted && !parsedExpected.ok && parsedExpected.error
                }
              />
            </Field>

            <p className='text-xs text-muted-foreground'>
              Values are JSON: <code>17</code>, <code>&quot;Adult&quot;</code>,{' '}
              <code>true</code>, <code>[1, 2, 3]</code>.
            </p>

            {callPreview && (
              <div className='p-3 bg-muted rounded-md'>
                <p className='font-mono text-xs'>
                  {callPreview} → {expected.trim() || '?'}
                </p>
              </div>
            )}
          </div>
        )}

        <Field>
          <FieldLabel htmlFor='testcase-order'>Order</FieldLabel>

          <Input
            id='testcase-order'
            type={'number'}
            min={1}
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            placeholder={exerciseId ? String(suggestedOrder) : undefined}
            aria-invalid={submitted && !!errors.order}
          />

          <PublicFieldError message={submitted && errors.order} />

          {!isEdit && exerciseId && (
            <p className='text-xs text-muted-foreground'>
              Leave empty to put it last in this exercise (order{' '}
              {suggestedOrder}).
            </p>
          )}
        </Field>

        <div className='flex items-center justify-between gap-x-4 rounded-lg border p-3'>
          <div className='flex flex-col'>
            <label
              htmlFor='testcase-published'
              className='text-sm font-medium'
            >
              Published
            </label>

            <p className='text-xs text-muted-foreground'>
              Only published test cases are used for grading.
            </p>
          </div>

          <Switch
            id='testcase-published'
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
          {isEdit ? 'Save Changes' : 'Create Test Case'}
        </Button>
      </SheetFooter>
    </form>
  );
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  formKey: number;
  testCase: TestCase | null; // null = create
  exercises: Exercise[];
  defaultExerciseId: number | null; // preselects the exercise currently filtered
  onSubmit: (payload: Partial<TestCaseFormValues>) => Promise<void>;
};

export function TestCaseFormSheet({
  open,
  onOpenChange,
  formKey,
  testCase,
  exercises,
  defaultExerciseId,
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
        <TestCaseForm
          key={formKey}
          testCase={testCase}
          exercises={exercises}
          defaultExerciseId={defaultExerciseId}
          onSubmit={onSubmit}
          onClose={() => onOpenChange(false)}
        />
      </SheetContent>
    </Sheet>
  );
}
