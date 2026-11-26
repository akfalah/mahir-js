'use client';

import Link from 'next/link';

import { Submission, SubmissionStatus } from '@/types';

import { useFetch } from '@/hooks/use-fetch';

import { formattedDate } from '@/lib/helpers/formatted-date';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';

import { FetchBoundary } from '@/components/shared/fetch-boundary';
import { PublicDataTable, Column } from '@/components/shared/public-data-table';

import { ArrowRight } from 'lucide-react';

const statusConfig: Record<
  SubmissionStatus,
  'secondary' | 'success' | 'destructive'
> = {
  PENDING: 'secondary',
  RUNNING: 'secondary',
  PASSED: 'success',
  FAILED: 'destructive',
  ERROR: 'destructive',
};

const columns: Column<Submission>[] = [
  {
    header: '#',
    className: 'w-14 text-muted-foreground',
    cell: (_, index) => index + 1,
  },
  {
    header: 'Exercise',
    className: 'font-medium',
    cell: (item) => item.exercise?.title,
  },
  {
    header: 'Status',
    cell: (item) => (
      <Badge variant={statusConfig[item.status]}>{item.status}</Badge>
    ),
  },
  {
    header: 'Submitted',
    className: 'text-muted-foreground',
    cell: (item) => formattedDate(item.createdAt),
  },
];

function SubmissionRowsSkeleton() {
  return (
    <div className='flex flex-col gap-y-4'>
      <Skeleton className='h-7 w-full' />
      <Skeleton className='h-7 w-full' />
      <Skeleton className='h-7 w-full' />
    </div>
  );
}

export function SubmissionsCardSkeleton() {
  return (
    <Card className='col-span-1 md:col-span-3 xl:col-span-4 py-4 lg:py-6 gap-y-5 lg:gap-y-6'>
      <CardHeader className='px-4 lg:px-6 flex items-center justify-between'>
        <Skeleton className='h-8 w-58' />
        <Skeleton className='h-8 w-29' />
      </CardHeader>

      <CardContent className='px-4 lg:px-6 flex flex-col gap-y-3'>
        <Skeleton className='h-8 w-full' />

        <Separator />

        <SubmissionRowsSkeleton />
      </CardContent>
    </Card>
  );
}

export function SubmissionsCard() {
  const { data, loading, error, retry } = useFetch<Submission[]>(
    '/submissions',
    { sortBy: 'createdAt', orderBy: 'desc', limit: 10 },
  );

  const submissions = data ?? [];

  return (
    <Card className='md:col-start-3 col-span-1 md:col-span-3 xl:col-span-4 py-4 lg:py-6 gap-y-5 lg:gap-y-6'>
      <CardHeader className='px-4 lg:px-6'>
        <CardTitle className='text-xl lg:text-2xl font-semibold'>
          Submission History
        </CardTitle>

        {!loading && !error && submissions.length > 0 && (
          <CardAction>
            <Button
              variant={'link'}
              render={<Link href={'/submissions'} />}
              nativeButton={false}
            >
              View More <ArrowRight />
            </Button>
          </CardAction>
        )}
      </CardHeader>

      <CardContent className='px-4 lg:px-6'>
        <FetchBoundary
          loading={loading}
          error={error}
          onRetry={retry}
          skeleton={<SubmissionRowsSkeleton />}
          errorClassName='h-82 md:h-93 lg:h-96'
        >
          <PublicDataTable<Submission>
            columns={columns}
            rows={submissions}
            getRowKey={(item) => item.id}
            loading={loading}
            bordered={false}
            skeletonRows={5}
            emptyMessage='No Submission yet.'
          />
        </FetchBoundary>
      </CardContent>
    </Card>
  );
}
