// app/admin/users/components/users-table.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';

import { User } from '@/types';

import { useAdminResource } from '@/hooks/use-admin-resource';

import { formattedDate } from '@/lib/helpers/formatted-date';
import { getInitials } from '@/lib/helpers/get-initials';

import { useAuthStore } from '@/stores/use-auth-store';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

import { AdminConfirmDeleteDialog } from '@/components/shared/admin-confirm-delete-dialog';
import { AdminErrorAlert } from '@/components/shared/admin-error-alert';
import { AdminSearchForm } from '@/components/shared/admin-search-form';
import { Column, PublicDataTable } from '@/components/shared/public-data-table';
import {
  Item,
  PublicFilterSelect,
} from '@/components/shared/public-filter-select';
import { PublicPagination } from '@/components/shared/public-pagination';

import { ClipboardCheck, Pencil, Plus, Trash2 } from 'lucide-react';

import { UserFormSheet, UserFormValues } from './user-form-sheet';

const roleItems: Item[] = [
  { label: 'All Roles', value: null },
  { label: 'Admin', value: 'ADMIN' },
  { label: 'Student', value: 'STUDENT' },
];

function getColumns({
  currentUserId,
  onEdit,
  onDelete,
}: {
  currentUserId: number | undefined;
  onEdit: (item: User) => void;
  onDelete: (item: User) => void;
}): Column<User>[] {
  return [
    {
      header: 'User',
      sortKey: 'name',
      cell: (item) => (
        <div className='flex items-center gap-x-3'>
          <Avatar className='size-9'>
            <AvatarImage
              src={item.imageUrl ?? undefined}
              alt={item.name}
            />

            <AvatarFallback className='text-xs font-semibold'>
              {getInitials(item.name)}
            </AvatarFallback>
          </Avatar>

          <div className='flex min-w-0 flex-col'>
            <span className='truncate font-medium'>
              {item.name}
              {item.id === currentUserId && (
                <span className='ml-2 text-xs text-muted-foreground'>
                  (you)
                </span>
              )}
            </span>

            <span className='truncate text-xs text-muted-foreground'>
              {item.email}
            </span>
          </div>
        </div>
      ),
    },
    {
      header: 'Role',
      sortKey: 'role',
      className: 'w-32',
      cell: (item) => (
        <Badge variant={item.role === 'ADMIN' ? 'tertiary' : 'secondary'}>
          {item.role === 'ADMIN' ? 'Admin' : 'Student'}
        </Badge>
      ),
    },
    {
      header: 'Joined',
      sortKey: 'createdAt',
      className: 'w-44 text-muted-foreground',
      cell: (item) => formattedDate(item.createdAt),
    },
    {
      header: 'Actions',
      className: 'w-36 text-right',
      cell: (item) => {
        const isSelf = item.id === currentUserId;

        return (
          <div className='flex justify-end gap-x-1'>
            {item.role === 'STUDENT' && (
              <Button
                variant={'ghost'}
                size={'icon-sm'}
                aria-label={`Submissions of ${item.name}`}
                render={<Link href={`/admin/submissions?userId=${item.id}`} />}
                nativeButton={false}
              >
                <ClipboardCheck />
              </Button>
            )}

            {isSelf ? (
              // your own account is edited on your profile (it also keeps the session in sync)
              <Button
                variant={'ghost'}
                size={'icon-sm'}
                aria-label='Edit your profile'
                render={<Link href='/admin/profile' />}
                nativeButton={false}
              >
                <Pencil />
              </Button>
            ) : (
              <Button
                variant={'ghost'}
                size={'icon-sm'}
                aria-label={`Edit ${item.name}`}
                onClick={() => onEdit(item)}
              >
                <Pencil />
              </Button>
            )}

            <Button
              variant={'ghost'}
              size={'icon-sm'}
              aria-label={`Delete ${item.name}`}
              disabled={isSelf}
              onClick={() => onDelete(item)}
            >
              <Trash2 className={isSelf ? undefined : 'text-destructive'} />
            </Button>
          </div>
        );
      },
    },
  ];
}

export function UsersTable() {
  const currentUserId = useAuthStore((state) => state.user?.id);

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
  } = useAdminResource<User>({
    endpoint: '/users',
    resourceName: 'User',
    initialParams: { page: 1, limit: 10, sortBy: 'createdAt', orderBy: 'desc' },
  });

  const [form, setForm] = useState<{
    open: boolean;
    user: User | null;
    key: number;
  }>({ open: false, user: null, key: 0 });

  const [remove, setRemove] = useState<{ open: boolean; user: User | null }>({
    open: false,
    user: null,
  });

  const openForm = (user: User | null) =>
    setForm((prev) => ({ open: true, user, key: prev.key + 1 }));

  const handleSubmit = async (payload: Partial<UserFormValues>) => {
    if (form.user) await updateItem(form.user.id, payload);
    else await createItem(payload);
  };

  const handleDelete = async (item: User) => {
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

  const columns = getColumns({
    currentUserId,
    onEdit: openForm,
    onDelete: (item) => setRemove({ open: true, user: item }),
  });

  return (
    <section className='flex flex-col gap-y-6'>
      <div className='flex flex-col lg:flex-row lg:items-center justify-between gap-3'>
        <AdminSearchForm
          placeholder='Search name or email...'
          onSearch={(search) => updateParams({ search })}
        />

        <div className='flex flex-wrap items-center gap-3'>
          <PublicFilterSelect
            title='Role'
            items={roleItems}
            value={params.role == null ? null : String(params.role)}
            onChange={(value) => updateParams({ role: value })}
          />

          <Button onClick={() => openForm(null)}>
            <Plus />
            New User
          </Button>
        </div>
      </div>

      {message && !isLoading && (
        <AdminErrorAlert
          message={message}
          onRetry={refresh}
        />
      )}

      <PublicDataTable<User>
        columns={columns}
        rows={items}
        getRowKey={(item) => item.id}
        loading={isLoading}
        sortBy={String(params.sortBy)}
        orderBy={String(params.orderBy)}
        onSort={handleSort}
        emptyMessage='No users found.'
        minWidthClassName='min-w-160'
      />

      <PublicPagination
        page={pagination.page}
        limit={pagination.limit}
        total={pagination.total}
        totalPages={pagination.totalPages}
        noun='users'
        onPageChange={(page) => updateParams({ page })}
        onLimitChange={(limit) => updateParams({ limit })}
      />

      <UserFormSheet
        open={form.open}
        onOpenChange={(open) => setForm((prev) => ({ ...prev, open }))}
        formKey={form.key}
        user={form.user}
        onSubmit={handleSubmit}
      />

      <AdminConfirmDeleteDialog
        open={remove.open}
        onOpenChange={(open) => setRemove((prev) => ({ ...prev, open }))}
        title={`Delete ${remove.user?.name ?? 'this user'}?`}
        description='This permanently deletes the account and, depending on your database rules, all of their submissions and progress.'
        onConfirm={async () => {
          if (remove.user) await handleDelete(remove.user);
        }}
      />
    </section>
  );
}
