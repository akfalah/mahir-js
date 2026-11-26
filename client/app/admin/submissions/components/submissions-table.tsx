'use client';

import { useState } from 'react';

import { Exercise, Submission } from '@/types';

import { useAdminResource } from '@/hooks/use-admin-resource';
import { useFetch } from '@/hooks/use-fetch';

import { formattedDate } from '@/lib/helpers/formatted-date';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

import { AdminErrorAlert } from '@/components/shared/admin-error-alert';
import { AdminSearchForm } from '@/components/shared/admin-search-form';
import { Column, PublicDataTable } from '@/components/shared/public-data-table';
import {
  Item,
  PublicFilterSelect,
} from '@/components/shared/public-filter-select';
import { PublicPagination } from '@/components/shared/public-pagination';

import { Eye, RefreshCw, X } from 'lucide-react';

import { SubmissionDetailSheet } from './submission-detail-sheet';
import { statusVariant } from './status-variant';
import { setUrlParam } from '@/lib/helpers/set-url-params';

const statusItems: Item[] = [
  { label: 'All Status', value: null },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Running', value: 'RUNNING' },
  { label: 'Passed', value: 'PASSED' },
  { label: 'Failed', value: 'FAILED' },
  { label: 'Error', value: 'ERROR' },
];

function getColumns(onView: (item: Submission) => void): Column<Submission>[] {
  return [
    {
      header: '#',
      sortKey: 'id',
      className: 'w-20 tabular-nums text-muted-foreground',
      cell: (item) => item.id,
    },
    {
      header: 'Student',
      cell: (item) => (
        <div className='flex min-w-0 flex-col'>
          <span className='truncate font-medium'>{item.user?.name ?? '–'}</span>

          <span className='truncate text-xs text-muted-foreground'>
            {item.user?.email}
          </span>
        </div>
      ),
    },
    {
      header: 'Exercise',
      sortKey: 'exerciseId',
      cell: (item) => item.exercise?.title ?? '–',
    },
    {
      header: 'Status',
      sortKey: 'status',
      className: 'w-32',
      cell: (item) => (
        <Badge
          variant={statusVariant[item.status]}
          className='w-20'
        >
          {item.status}
        </Badge>
      ),
    },
    {
      header: 'Submitted',
      sortKey: 'createdAt',
      className: 'w-44 text-muted-foreground',
      cell: (item) => formattedDate(item.createdAt),
    },
    {
      header: 'Actions',
      className: 'w-24 text-right',
      cell: (item) => (
        <div className='flex justify-end'>
          <Button
            variant={'ghost'}
            size={'icon-sm'}
            aria-label={`View submission ${item.id}`}
            onClick={() => onView(item)}
          >
            <Eye />
          </Button>
        </div>
      ),
    },
  ];
}

export function SubmissionsTable({
  initialUserId,
}: {
  initialUserId: number | null;
}) {
  const exercisesQuery = useFetch<Exercise[]>('/exercises', { limit: 100 });
  const exercises = [...(exercisesQuery.data ?? [])].sort(
    (a, b) =>
      (a.material?.order ?? 0) - (b.material?.order ?? 0) || a.order - b.order,
  );

  const {
    items,
    params,
    pagination,
    isLoading,
    message,
    updateParams,
    refresh,
  } = useAdminResource<Submission>({
    endpoint: '/submissions',
    resourceName: 'Submission',
    initialParams: {
      page: 1,
      limit: 10,
      sortBy: 'createdAt',
      orderBy: 'desc',
      userId: initialUserId,
    },
  });

  const [view, setView] = useState<{ open: boolean; item: Submission | null }>({
    open: false,
    item: null,
  });

  const exerciseItems: Item[] = [
    { label: 'All Exercises', value: null },
    ...exercises.map((item) => ({ label: item.title, value: String(item.id) })),
  ];

  // clicking the same header again flips the direction
  const handleSort = (key: string) => {
    updateParams({
      sortBy: key,
      orderBy:
        params.sortBy === key && params.orderBy === 'asc' ? 'desc' : 'asc',
    });
  };

  const columns = getColumns((item) => setView({ open: true, item }));

  // the filters that came from a link, shown so they can be cleared
  const userFilter = params.userId == null ? null : Number(params.userId);

  return (
    <section className='flex flex-col gap-y-6'>
      <div className='flex flex-col lg:flex-row lg:items-center justify-between gap-3'>
        <AdminSearchForm
          placeholder='Search exercise...'
          onSearch={(search) => updateParams({ search })}
        />

        <div className='flex flex-wrap items-center gap-3'>
          <PublicFilterSelect
            title='Exercise'
            items={exerciseItems}
            value={params.exerciseId == null ? null : String(params.exerciseId)}
            onChange={(value) => updateParams({ exerciseId: value })}
          />

          <PublicFilterSelect
            title='Status'
            items={statusItems}
            value={params.status == null ? null : String(params.status)}
            onChange={(value) => updateParams({ status: value })}
          />

          <Button
            variant='outline'
            size='icon'
            aria-label='Refresh'
            onClick={refresh}
          >
            <RefreshCw />
          </Button>
        </div>
      </div>

      {userFilter !== null && (
        <div className='flex flex-wrap items-center gap-2'>
          {userFilter !== null && (
            <Badge
              variant={'tertiary'}
              className='gap-x-1'
            >
              Student: {items[0]?.user?.name ?? `#${userFilter}`}
              <button
                aria-label='Clear student filter'
                onClick={() => {
                  setUrlParam('userId', null);
                  updateParams({ userId: null });
                }}
              >
                <X className='size-3' />
              </button>
            </Badge>
          )}
        </div>
      )}

      {message && !isLoading && (
        <AdminErrorAlert
          message={message}
          onRetry={refresh}
        />
      )}

      <PublicDataTable<Submission>
        columns={columns}
        rows={items}
        getRowKey={(item) => item.id}
        loading={isLoading}
        sortBy={String(params.sortBy)}
        orderBy={String(params.orderBy)}
        onSort={handleSort}
        emptyMessage='No submissions found.'
        minWidthClassName='min-w-200'
      />

      <PublicPagination
        page={pagination.page}
        limit={pagination.limit}
        total={pagination.total}
        totalPages={pagination.totalPages}
        noun='submissions'
        onPageChange={(page) => updateParams({ page })}
        onLimitChange={(limit) => updateParams({ limit })}
      />

      <SubmissionDetailSheet
        open={view.open}
        onOpenChange={(open) => setView((prev) => ({ ...prev, open }))}
        item={view.item}
      />
    </section>
  );
}
