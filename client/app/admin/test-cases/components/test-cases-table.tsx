'use client';

import { useState } from 'react';

import { Exercise, TestCase } from '@/types';

import { useAdminResource } from '@/hooks/use-admin-resource';
import { useFetch } from '@/hooks/use-fetch';

import { setUrlParam } from '@/lib/helpers/set-url-params';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

import { AdminConfirmDeleteDialog } from '@/components/shared/admin-confirm-delete-dialog';
import { AdminErrorAlert } from '@/components/shared/admin-error-alert';
import { AdminSearchForm } from '@/components/shared/admin-search-form';
import { PublicDataTable, Column } from '@/components/shared/public-data-table';
import {
  PublicFilterSelect,
  Item,
} from '@/components/shared/public-filter-select';
import { PublicPagination } from '@/components/shared/public-pagination';

import { Pencil, Plus, Trash2 } from 'lucide-react';

import { TestCaseFormSheet, TestCaseFormValues } from './test-case-form-sheet';

const statusItems: Item[] = [
  { label: 'All Status', value: null },
  { label: 'Published', value: 'true' },
  { label: 'Draft', value: 'false' },
];

function getColumns({
  exerciseById,
  canSortByOrder,
  onEdit,
  onDelete,
}: {
  exerciseById: Map<number, Exercise>;
  canSortByOrder: boolean;
  onEdit: (item: TestCase) => void;
  onDelete: (item: TestCase) => void;
}): Column<TestCase>[] {
  return [
    {
      header: '#',
      // the API only allows sortBy=order together with an exercise filter
      sortKey: canSortByOrder ? 'order' : undefined,
      className: 'w-20 tabular-nums text-muted-foreground',
      cell: (item) => item.order,
    },
    {
      header: 'Description',
      className: 'font-medium',
      cell: (item) => (
        <p className='line-clamp-4 whitespace-normal'>{item.description}</p>
      ),
    },
    {
      header: 'Exercise',
      sortKey: 'exerciseId',
      className: 'text-muted-foreground',
      cell: (item) => item.exercise?.title ?? '–',
    },
    {
      header: 'Input',
      cell: (item) => {
        // follow the exercise's parameter order (stored JSON may reorder keys)
        const names =
          exerciseById.get(item.exerciseId)?.parameterNames ??
          Object.keys(item.input);

        return (
          <p className='font-mono truncate'>
            {names.map((name) => JSON.stringify(item.input[name])).join(', ')}
          </p>
        );
      },
    },
    {
      header: 'Expected',
      cell: (item) => {
        return (
          <p className='font-mono truncate'>
            {JSON.stringify(item.expected.result)}
          </p>
        );
      },
    },
    {
      header: 'Status',
      sortKey: 'isPublished',
      cell: (item) => (
        <Badge variant={item.isPublished ? 'success' : 'secondary'}>
          {item.isPublished ? 'Published' : 'Draft'}
        </Badge>
      ),
    },
    {
      header: 'Actions',
      className: 'w-28 text-right',
      cell: (item) => (
        <div className='flex justify-end gap-x-1'>
          <Button
            variant={'ghost'}
            size={'icon-sm'}
            aria-label={`Edit test case ${item.order}`}
            onClick={() => onEdit(item)}
          >
            <Pencil />
          </Button>

          <Button
            variant={'ghost'}
            size={'icon-sm'}
            aria-label={`Delete test case ${item.order}`}
            onClick={() => onDelete(item)}
          >
            <Trash2 className='text-destructive' />
          </Button>
        </div>
      ),
    },
  ];
}

export function TestCasesTable({
  initialExerciseId,
}: {
  initialExerciseId: number | null;
}) {
  // used by the filter and by the form: "Material › Exercise", in curriculum order
  const exercisesQuery = useFetch<Exercise[]>('/exercises', { limit: 100 });
  const exercises = [...(exercisesQuery.data ?? [])].sort(
    (a, b) =>
      (a.material?.order ?? 0) - (b.material?.order ?? 0) || a.order - b.order,
  );
  const exerciseById = new Map(exercises.map((item) => [item.id, item]));

  const {
    items,
    params,
    pagination,
    isLoading,
    message,
    updateParams,
    refresh,
    createItem,
    updateItem,
    deleteItem,
  } = useAdminResource<TestCase>({
    endpoint: '/test-cases',
    resourceName: 'Test case',
    // "order" needs an exercise filter, so it only starts that way when one is given
    initialParams: {
      page: 1,
      limit: 10,
      sortBy: initialExerciseId ? 'order' : 'createdAt',
      orderBy: initialExerciseId ? 'asc' : 'desc',
      exerciseId: initialExerciseId,
    },
  });

  const [form, setForm] = useState<{
    open: boolean;
    testCase: TestCase | null;
    key: number;
  }>({ open: false, testCase: null, key: 0 });

  const [remove, setRemove] = useState<{
    open: boolean;
    testCase: TestCase | null;
  }>({ open: false, testCase: null });

  const exerciseFilter =
    params.exerciseId == null ? null : String(params.exerciseId);

  const exerciseItems: Item[] = [
    { label: 'All Exercises', value: null },
    ...exercises.map((item) => ({
      label: `${item.material?.title ?? 'Material'} › ${item.title}`,
      value: String(item.id),
    })),
  ];

  const openForm = (testCase: TestCase | null) =>
    setForm((prev) => ({ open: true, testCase, key: prev.key + 1 }));

  const handleSubmit = async (payload: Partial<TestCaseFormValues>) => {
    if (form.testCase) await updateItem(form.testCase.id, payload);
    else await createItem(payload);
  };

  const handleDelete = async (item: TestCase) => {
    await deleteItem(item.id);

    // the last row of a page was deleted: step back one page
    if (items.length === 1 && pagination.page > 1) {
      updateParams({ page: pagination.page - 1 });
    }
  };

  // choosing an exercise unlocks sorting by order; clearing it must leave that sort
  const handleExerciseChange = (value: string | null) => {
    setUrlParam('exerciseId', value);

    updateParams({
      exerciseId: value,
      sortBy: value ? 'order' : 'createdAt',
      orderBy: value ? 'asc' : 'desc',
    });
  };

  // clicking the same header again flips the direction
  const handleSort = (key: string) => {
    updateParams({
      sortBy: key,
      orderBy:
        params.sortBy === key && params.orderBy === 'asc' ? 'desc' : 'asc',
    });
  };

  const columns = getColumns({
    exerciseById,
    canSortByOrder: exerciseFilter !== null,
    onEdit: openForm,
    onDelete: (item) => setRemove({ open: true, testCase: item }),
  });

  const errorMessage = message ?? exercisesQuery.error;

  return (
    <section className='flex flex-col gap-y-6'>
      <div className='flex flex-col lg:flex-row lg:items-center justify-between gap-3'>
        <AdminSearchForm
          placeholder='Search test case...'
          onSearch={(search) => updateParams({ search })}
        />

        <div className='flex flex-wrap items-center gap-3'>
          <PublicFilterSelect
            title='Exercise'
            items={exerciseItems}
            value={exerciseFilter}
            onChange={handleExerciseChange}
          />

          <PublicFilterSelect
            title='Status'
            items={statusItems}
            value={
              params.isPublished === undefined
                ? null
                : String(params.isPublished)
            }
            onChange={(value) => updateParams({ isPublished: value })}
          />

          <Button
            onClick={() => openForm(null)}
            disabled={exercisesQuery.loading}
          >
            <Plus />
            New Test Case
          </Button>
        </div>
      </div>

      {errorMessage && !isLoading && (
        <AdminErrorAlert
          message={errorMessage}
          onRetry={() => {
            refresh();
            exercisesQuery.retry();
          }}
        />
      )}

      <PublicDataTable<TestCase>
        columns={columns}
        rows={items}
        getRowKey={(item) => item.id}
        loading={isLoading}
        sortBy={String(params.sortBy)}
        orderBy={String(params.orderBy)}
        onSort={handleSort}
        emptyMessage='No test cases found.'
        minWidthClassName='min-w-220'
      />

      <PublicPagination
        page={pagination.page}
        limit={pagination.limit}
        total={pagination.total}
        totalPages={pagination.totalPages}
        noun='test cases'
        onPageChange={(page) => updateParams({ page })}
        onLimitChange={(limit) => updateParams({ limit })}
      />

      <TestCaseFormSheet
        open={form.open}
        onOpenChange={(open) => setForm((prev) => ({ ...prev, open }))}
        formKey={form.key}
        testCase={form.testCase}
        exercises={exercises}
        defaultExerciseId={exerciseFilter ? Number(exerciseFilter) : null}
        onSubmit={handleSubmit}
      />

      <AdminConfirmDeleteDialog
        open={remove.open}
        onOpenChange={(open) => setRemove((prev) => ({ ...prev, open }))}
        title={`Delete test case ${remove.testCase?.order ?? ''}?`}
        description='This cannot be undone. Past submissions keep their old results, but the exercise will be graded without this test case from now on.'
        onConfirm={async () => {
          if (remove.testCase) await handleDelete(remove.testCase);
        }}
      />
    </section>
  );
}
