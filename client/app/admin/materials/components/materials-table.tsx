'use client';

import { useState } from 'react';
import Link from 'next/link';

import { Material, Module } from '@/types';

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

import { MaterialFormSheet, MaterialFormValues } from './material-form-sheet';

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
  onEdit: (item: Material) => void;
  onDelete: (item: Material) => void;
}): Column<Material>[] {
  return [
    {
      header: '#',
      // the API only allows sortBy=order together with a module filter
      sortKey: canSortByOrder ? 'order' : undefined,
      className: 'w-20 tabular-nums text-muted-foreground',
      cell: (item) => item.order,
    },
    {
      header: 'Title',
      sortKey: 'title',
      className: 'font-medium',
      cell: (item) => item.title,
    },
    {
      header: 'Module',
      sortKey: 'moduleId',
      className: 'text-muted-foreground',
      cell: (item) => item.module?.title ?? '–',
    },
    {
      header: 'Status',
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
      className: 'w-28 text-right',
      cell: (item) => (
        <div className='flex justify-end gap-x-1'>
          <Button
            variant={'ghost'}
            size={'icon-sm'}
            aria-label={`Test cases of ${item.title}`}
            render={<Link href={`/admin/exercises?materialId=${item.id}`} />}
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

export function MaterialsTable({
  initialModuleId,
}: {
  initialModuleId: number | null;
}) {
  // used by the filter and by the form
  const modulesQuery = useFetch<Module[]>('/modules', {
    sortBy: 'order',
    orderBy: 'asc',
    limit: 100,
  });
  const modules = modulesQuery.data ?? [];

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
  } = useAdminResource<Material>({
    endpoint: '/materials',
    resourceName: 'Material',
    // no "order" here: it needs a module filter
    initialParams: {
      page: 1,
      limit: 10,
      sortBy: initialModuleId ? 'order' : 'createdAt',
      orderBy: initialModuleId ? 'asc' : 'desc',
      moduleId: initialModuleId,
    },
  });

  const [form, setForm] = useState<{
    open: boolean;
    material: Material | null;
    key: number;
  }>({ open: false, material: null, key: 0 });

  const [remove, setRemove] = useState<{
    open: boolean;
    material: Material | null;
  }>({ open: false, material: null });

  const moduleFilter = params.moduleId == null ? null : String(params.moduleId);

  const moduleItems: Item[] = [
    { label: 'All Modules', value: null },
    ...modules.map((item) => ({ label: item.title, value: String(item.id) })),
  ];

  const openForm = (material: Material | null) =>
    setForm((prev) => ({ open: true, material, key: prev.key + 1 }));

  const handleSubmit = async (payload: Partial<MaterialFormValues>) => {
    if (form.material) await updateItem(form.material.id, payload);
    else await createItem(payload);
  };

  const handleDelete = async (item: Material) => {
    await deleteItem(item.id);

    // the last row of a page was deleted: step back one page
    if (items.length === 1 && pagination.page > 1) {
      updateParams({ page: pagination.page - 1 });
    }
  };

  // choosing a module unlocks sorting by order; clearing it must leave that sort
  const handleModuleChange = (value: string | null) => {
    setUrlParam('moduleId', value);

    updateParams({
      moduleId: value,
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
    canSortByOrder: moduleFilter !== null,
    onEdit: openForm,
    onDelete: (item) => setRemove({ open: true, material: item }),
  });

  return (
    <section className='flex flex-col gap-y-6'>
      <div className='flex flex-col lg:flex-row lg:items-center justify-between gap-3'>
        <AdminSearchForm
          placeholder={'Search material...'}
          onSearch={(search) => updateParams({ search })}
        />

        <div className='flex flex-wrap items-center gap-3'>
          <PublicFilterSelect
            title='Module'
            items={moduleItems}
            value={moduleFilter}
            onChange={handleModuleChange}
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

          <Button onClick={() => openForm(null)}>
            <Plus />
            New Material
          </Button>
        </div>
      </div>

      {message && !isLoading && (
        <AdminErrorAlert
          message={message}
          onRetry={refresh}
        />
      )}

      <PublicDataTable<Material>
        columns={columns}
        rows={items}
        getRowKey={(item) => item.id}
        loading={isLoading}
        sortBy={String(params.sortBy)}
        orderBy={String(params.orderBy)}
        onSort={handleSort}
        emptyMessage='No materials found.'
        minWidthClassName='min-w-200'
      />

      <PublicPagination
        page={pagination.page}
        limit={pagination.limit}
        total={pagination.total}
        totalPages={pagination.totalPages}
        noun='materials'
        onPageChange={(page) => updateParams({ page })}
        onLimitChange={(limit) => updateParams({ limit })}
      />

      <MaterialFormSheet
        open={form.open}
        onOpenChange={(open) => setForm((prev) => ({ ...prev, open }))}
        formKey={form.key}
        material={form.material}
        modules={modules}
        onSubmit={handleSubmit}
      />

      <AdminConfirmDeleteDialog
        open={remove.open}
        onOpenChange={(open) => setRemove((prev) => ({ ...prev, open }))}
        title={`Delete "${remove.material?.title ?? ''}"?`}
        description='This cannot be undone. Depending on your database rules, its exercises, test cases and students’ progress may be deleted with it.'
        onConfirm={async () => {
          if (remove.material) await handleDelete(remove.material);
        }}
      />
    </section>
  );
}
