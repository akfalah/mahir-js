'use client';

import { useState } from 'react';
import { cn } from 'cn';

import { Submission, SubmissionStatus } from '@/types';

import { useFetch } from '@/hooks/use-fetch';

import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';

import { FetchBoundary } from '@/components/shared/fetch-boundary';
import {
  PublicFilterSelect,
  Item,
} from '@/components/shared/public-filter-select';
import { PublicHeader } from '@/components/shared/public-header';
import { PublicPagination } from '@/components/shared/public-pagination';

import { SubmissionCard, SubmissionCardSkeleton } from './submission-card';

import { FileX, Search } from 'lucide-react';

type Filters = {
  search: string;
  status: SubmissionStatus | null;
  orderBy: 'asc' | 'desc';
  page: number;
  limit: number;
};

const defaultFilters: Filters = {
  search: '',
  status: null,
  orderBy: 'desc',
  page: 1,
  limit: 25,
};

const statusItems: Item[] = [
  { label: 'All Status', value: null },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Running', value: 'RUNNING' },
  { label: 'Passed', value: 'PASSED' },
  { label: 'Failed', value: 'FAILED' },
  { label: 'Error', value: 'ERROR' },
];

const orderItems: Item[] = [
  { label: 'Ascending', value: 'asc' },
  { label: 'Descending', value: 'desc' },
];

function SubmissionCardListSkeleton() {
  return (
    <div className='flex flex-col gap-y-5 lg:gap-y-6'>
      <SubmissionCardSkeleton />
      <SubmissionCardSkeleton />
      <SubmissionCardSkeleton />
    </div>
  );
}

export function SubmissionListSkeleton() {
  return (
    <div className='flex flex-col gap-y-8 lg:gap-y-12'>
      <Skeleton className='h-9 lg:h-10 w-72' />

      <div className='flex flex-col gap-y-6 lg:gap-y-8'>
        <div className='flex flex-col md:flex-row md:items-center justify-between gap-3'>
          <Skeleton className='h-8 w-full md:max-w-80' />

          <div className='flex flex-wrap md:flex-nowrap items-center gap-x-3 *:h-8 *:w-30'>
            <Skeleton />
            <Skeleton />
            <Skeleton />
          </div>
        </div>

        <SubmissionCardListSkeleton />

        <div className='h-8 flex flex-col md:flex-row items-center justify-between gap-4 *:h-8'>
          <Skeleton className='w-24' />
          <Skeleton className='w-30' />
        </div>
      </div>
    </div>
  );
}

export function SubmissionList() {
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [searchInput, setSearchInput] = useState('');
  const [openId, setOpenId] = useState<number | null>(null);

  // any change to `filters` refetches by itself
  const { data, pagination, loading, error, retry } = useFetch<Submission[]>(
    '/submissions',
    filters,
    { keepPrevious: true },
  );

  const submissions = data ?? [];
  const refreshing = loading && data !== null; // a new request while old data is on screen

  const updateFilters = (changes: Partial<Filters>) => {
    setOpenId(null);
    setFilters((prev) => ({ ...prev, page: 1, ...changes }));
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilters({ search: searchInput.trim() });
  };

  const hasFilters = filters.search !== '' || filters.status !== null;

  return (
    <>
      <PublicHeader title={'Submission History'} />

      <div className='flex flex-col gap-y-6 lg:gap-y-8'>
        <div className='flex flex-col md:flex-row md:items-center justify-between gap-3'>
          <form
            onSubmit={handleSearch}
            className='w-full md:max-w-80'
          >
            <ButtonGroup className='w-full'>
              <Input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={'Search exercise...'}
                className='bg-background'
              />

              <Button
                type={'submit'}
                variant={'outline'}
                aria-label='Search'
              >
                <Search />
              </Button>
            </ButtonGroup>
          </form>

          <div className='flex flex-wrap md:flex-nowrap items-center gap-x-3'>
            <PublicFilterSelect
              title='Status'
              items={statusItems}
              value={filters.status}
              onChange={(value) =>
                updateFilters({ status: value as SubmissionStatus | null })
              }
            />

            <PublicFilterSelect
              title='Order'
              items={orderItems}
              value={filters.orderBy}
              onChange={(value) => {
                if (value) {
                  updateFilters({ orderBy: value as Filters['orderBy'] });
                }
              }}
            />
          </div>
        </div>

        <FetchBoundary
          loading={loading && data === null}
          error={error}
          onRetry={retry}
          skeleton={<SubmissionListSkeleton />}
          errorClassName='h-82 md:h-93 lg:h-96'
        >
          {submissions.length === 0 ? (
            <>
              <FileX className='size-6' />

              <p>
                {hasFilters
                  ? 'No submissions match your filters.'
                  : 'No submissions yet.'}
              </p>
            </>
          ) : (
            <div className='flex flex-col gap-y-6 lg:gap-y-8'>
              <div
                aria-busy={refreshing}
                className={cn(
                  'flex flex-col gap-y-5 lg:gap-y-6 transition-opacity',
                  refreshing && 'opacity-50 pointer-events-none',
                )}
              >
                {submissions.map((item) => (
                  <SubmissionCard
                    key={item.id}
                    item={item}
                    expanded={openId === item.id}
                    onToggle={() =>
                      setOpenId((current) =>
                        current === item.id ? null : item.id,
                      )
                    }
                  />
                ))}
              </div>

              <PublicPagination
                page={filters.page}
                limit={filters.limit}
                total={pagination?.total ?? 0}
                totalPages={pagination?.totalPages ?? 1}
                noun='submissions'
                onPageChange={(page) => updateFilters({ page })}
                onLimitChange={(limit) => updateFilters({ limit })}
              />
            </div>
          )}
        </FetchBoundary>
      </div>
    </>
  );
}
