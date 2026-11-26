'use client';

import { useState } from 'react';
import Link from 'next/link';

import { Module } from '@/types';

import { useAdminResource } from '@/hooks/use-admin-resource';

import { formattedDate } from '@/lib/helpers/formatted-date';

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

import { ModuleFormSheet, ModuleFormValues } from './module-form-sheet';

import { ListChecks, Pencil, Plus, Trash2 } from 'lucide-react';

const statusItems: Item[] = [
  { label: 'All Status', value: null },
  { label: 'Published', value: 'true' },
  { label: 'Draft', value: 'false' },
];

function getColumns(
  onEdit: (item: Module) => void,
  onDelete: (item: Module) => void,
): Column<Module>[] {
  return [
    {
      header: '#',
      sortKey: 'order',
      className: 'w-24 tabular-nums text-muted-foreground',
      cell: (item) => item.order,
    },
    {
      header: 'Title',
      sortKey: 'title',
      className: 'font-medium',
      cell: (item) => item.title,
    },
    {
      header: 'Description',
      className: 'max-w-96',
      cell: (item) => (
        <p className='line-clamp-4 whitespace-normal text-muted-foreground'>
          {item.description}
        </p>
      ),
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
      className: 'hidden md:table-cell text-muted-foreground',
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
            render={<Link href={`/admin/materials?moduleId=${item.id}`} />}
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

export function ModulesTable() {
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
  } = useAdminResource<Module>({
    endpoint: '/modules',
    resourceName: 'Module',
    initialParams: { page: 1, limit: 10, sortBy: 'order', orderBy: 'asc' },
  });

  // `module` stays set while the dialog animates closed, so the title doesn't flicker
  const [form, setForm] = useState<{
    open: boolean;
    module: Module | null;
    key: number;
  }>({ open: false, module: null, key: 0 });

  const [remove, setRemove] = useState<{
    open: boolean;
    module: Module | null;
  }>({ open: false, module: null });

  const openForm = (module: Module | null) =>
    setForm((prev) => ({ open: true, module, key: prev.key + 1 }));

  const handleSubmit = async (payload: Partial<ModuleFormValues>) => {
    if (form.module) await updateItem(form.module.id, payload);
    else await createItem(payload);
  };

  const handleDelete = async (item: Module) => {
    await deleteItem(item.id);

    // the last row of a page was deleted: step back one page
    if (items.length === 1 && pagination.page > 1) {
      updateParams({ page: pagination.page - 1 });
    }
  };

  // clicking the same header again flips the direction
  const handleSort = (key: string) => {
    updateParams({
      sortBy: key,
      orderBy:
        params.sortBy === key && params.orderBy === 'asc' ? 'desc' : 'asc',
    });
  };

  const columns = getColumns(openForm, (item) =>
    setRemove({ open: true, module: item }),
  );

  return (
    <section className='flex flex-col gap-y-6'>
      <div className='flex flex-col md:flex-row md:items-center justify-between gap-3'>
        <AdminSearchForm
          placeholder={'Search module...'}
          onSearch={(search) => updateParams({ search })}
        />

        <div className='flex items-center gap-x-3'>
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
            New Module
          </Button>
        </div>
      </div>

      {message && !isLoading && (
        <AdminErrorAlert
          message={message}
          onRetry={refresh}
        />
      )}

      <PublicDataTable<Module>
        columns={columns}
        rows={items}
        getRowKey={(item) => item.id}
        loading={isLoading}
        sortBy={String(params.sortBy)}
        orderBy={String(params.orderBy)}
        onSort={handleSort}
        emptyMessage='No modules found.'
      />

      <PublicPagination
        page={pagination.page}
        limit={pagination.limit}
        total={pagination.total}
        totalPages={pagination.totalPages}
        noun='modules'
        onPageChange={(page) => updateParams({ page })}
        onLimitChange={(limit) => updateParams({ limit })}
      />

      <ModuleFormSheet
        open={form.open}
        onOpenChange={(open) => setForm((prev) => ({ ...prev, open }))}
        formKey={form.key}
        module={form.module}
        defaultOrder={pagination.total + 1}
        onSubmit={handleSubmit}
      />

      <AdminConfirmDeleteDialog
        open={remove.open}
        onOpenChange={(open) => setRemove((prev) => ({ ...prev, open }))}
        title={`Delete "${remove.module?.title ?? ''}"?`}
        description='This cannot be undone. Depending on your database rules, its materials, exercises and students’ progress may be deleted with it.'
        onConfirm={async () => {
          if (remove.module) await handleDelete(remove.module);
        }}
      />
    </section>
  );
}
