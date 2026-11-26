'use client';

import { useState } from 'react';
import Link from 'next/link';

import { Exercise, Material } from '@/types';

import { useAdminResource } from '@/hooks/use-admin-resource';
import { useFetch } from '@/hooks/use-fetch';

import { formattedDate } from '@/lib/helpers/formatted-date';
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

import { ListChecks, Pencil, Plus, Trash2 } from 'lucide-react';

import { ExerciseFormSheet, ExerciseFormValues } from './exercise-form-sheet';

const statusItems: Item[] = [
  { label: 'All Status', value: null },
  { label: 'Published', value: 'true' },
  { label: 'Draft', value: 'false' },
];

function getColumns({
  canSortByOrder,
  onEdit,
  onDelete,
}: {
  canSortByOrder: boolean;
  onEdit: (item: Exercise) => void;
  onDelete: (item: Exercise) => void;
}): Column<Exercise>[] {
  return [
    {
      header: '#',
      // the API only allows sortBy=order together with a material filter
      sortKey: canSortByOrder ? 'order' : undefined,
      className: 'w-20 tabular-nums text-muted-foreground',
      cell: (item) => item.order,
    },
    {
      header: 'Title',
      sortKey: 'title',
      cell: (item) => item.title,
    },
    {
      header: 'Material',
      sortKey: 'materialId',
      className: 'text-muted-foreground',
      cell: (item) => item.material?.title ?? '–',
    },
    {
      header: 'Function',
      cell: (item) => {
        return (
          <p className='font-mono'>
            {item.functionName
              ? `${item.functionName}(${(item.parameterNames ?? []).join(', ')})`
              : '–'}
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
      header: 'Created',
      sortKey: 'createdAt',
      className: 'text-muted-foreground',
      cell: (item) => formattedDate(item.createdAt),
    },
    {
      header: 'Actions',
      className: 'w-36 text-right',
      cell: (item) => (
        <div className='flex justify-end gap-x-1'>
          <Button
            variant={'ghost'}
            size={'icon-sm'}
            aria-label={`Test cases of ${item.title}`}
            render={<Link href={`/admin/test-cases?exerciseId=${item.id}`} />}
            nativeButton={false}
          >
            <ListChecks />
          </Button>

          <Button
            variant={'ghost'}
            size={'icon-sm'}
            aria-label={`Edit ${item.title}`}
            onClick={() => onEdit(item)}
          >
            <Pencil />
          </Button>

          <Button
            variant={'ghost'}
            size={'icon-sm'}
            aria-label={`Delete ${item.title}`}
            onClick={() => onDelete(item)}
          >
            <Trash2 className='text-destructive' />
          </Button>
        </div>
      ),
    },
  ];
}

export function ExercisesTable({
  initialMaterialId,
}: {
  initialMaterialId: number | null;
}) {
  // used by the filter and by the form: "Module › Material", in curriculum order
  const materialsQuery = useFetch<Material[]>('/materials', { limit: 100 });
  const materials = [...(materialsQuery.data ?? [])].sort(
    (a, b) =>
      (a.module?.order ?? 0) - (b.module?.order ?? 0) || a.order - b.order,
  );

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
  } = useAdminResource<Exercise>({
    endpoint: '/exercises',
    resourceName: 'Exercise',
    // no "order" here: it needs a material filter
    initialParams: {
      page: 1,
      limit: 10,
      sortBy: initialMaterialId ? 'order' : 'createdAt',
      orderBy: initialMaterialId ? 'asc' : 'desc',
      materialId: initialMaterialId,
    },
  });

  const [form, setForm] = useState<{
    open: boolean;
    exercise: Exercise | null;
    key: number;
  }>({ open: false, exercise: null, key: 0 });

  const [remove, setRemove] = useState<{
    open: boolean;
    exercise: Exercise | null;
  }>({ open: false, exercise: null });

  const materialFilter =
    params.materialId == null ? null : String(params.materialId);

  const materialItems: Item[] = [
    { label: 'All Materials', value: null },
    ...materials.map((item) => ({
      label: `${item.module?.title ?? 'Module'} › ${item.title}`,
      value: String(item.id),
    })),
  ];

  const openForm = (exercise: Exercise | null) =>
    setForm((prev) => ({ open: true, exercise, key: prev.key + 1 }));

  const handleSubmit = async (payload: Partial<ExerciseFormValues>) => {
    if (form.exercise) await updateItem(form.exercise.id, payload);
    else await createItem(payload);
  };

  const handleDelete = async (item: Exercise) => {
    await deleteItem(item.id);

    // the last row of a page was deleted: step back one page
    if (items.length === 1 && pagination.page > 1) {
      updateParams({ page: pagination.page - 1 });
    }
  };

  // choosing a material unlocks sorting by order; clearing it must leave that sort
  const handleMaterialChange = (value: string | null) => {
    setUrlParam('materialId', value);
    
    updateParams({
      materialId: value,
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
    canSortByOrder: materialFilter !== null,
    onEdit: openForm,
    onDelete: (item) => setRemove({ open: true, exercise: item }),
  });

  return (
    <section className='flex flex-col gap-y-6'>
      <div className='flex flex-col lg:flex-row lg:items-center justify-between gap-3'>
        <AdminSearchForm
          placeholder='Search exercise...'
          onSearch={(search) => updateParams({ search })}
        />

        <div className='flex flex-wrap items-center gap-3'>
          <PublicFilterSelect
            title='Material'
            items={materialItems}
            value={materialFilter}
            onChange={handleMaterialChange}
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
            disabled={materialsQuery.loading}
          >
            <Plus />
            New Exercise
          </Button>
        </div>
      </div>

      {message && !isLoading && (
        <AdminErrorAlert
          message={message}
          onRetry={refresh}
        />
      )}

      <PublicDataTable<Exercise>
        columns={columns}
        rows={items}
        getRowKey={(item) => item.id}
        loading={isLoading}
        sortBy={String(params.sortBy)}
        orderBy={String(params.orderBy)}
        onSort={handleSort}
        emptyMessage='No exercises found.'
        minWidthClassName='min-w-200'
      />

      <PublicPagination
        page={pagination.page}
        limit={pagination.limit}
        total={pagination.total}
        totalPages={pagination.totalPages}
        noun='exercises'
        onPageChange={(page) => updateParams({ page })}
        onLimitChange={(limit) => updateParams({ limit })}
      />

      <ExerciseFormSheet
        open={form.open}
        onOpenChange={(open) => setForm((prev) => ({ ...prev, open }))}
        formKey={form.key}
        exercise={form.exercise}
        materials={materials}
        onSubmit={handleSubmit}
      />

      <AdminConfirmDeleteDialog
        open={remove.open}
        onOpenChange={(open) => setRemove((prev) => ({ ...prev, open }))}
        title={`Delete "${remove.exercise?.title ?? ''}"?`}
        description='This cannot be undone. Depending on your database rules, its test cases and every student’s submissions for it may be deleted with it.'
        onConfirm={async () => {
          if (remove.exercise) await handleDelete(remove.exercise);
        }}
      />
    </section>
  );
}
