'use client';

import { cn } from 'cn';

import { OverviewProgress } from '@/types';

import { useFetch } from '@/hooks/use-fetch';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

import { FetchBoundary } from '@/components/shared/fetch-boundary';

import {
  BookOpenText,
  FileCode2,
  FileX,
  LucideIcon,
  NotebookText,
  PieChart,
} from 'lucide-react';

function StatCard({
  icon,
  label,
  count,
  percentage,
}: {
  icon: LucideIcon;
  label: 'modules' | 'materials' | 'exercises' | 'overall progress';
  count?: { completed: number; total: number };
  percentage?: number;
}) {
  const iconBackground: Record<
    'modules' | 'materials' | 'exercises' | 'overall progress',
    string
  > = {
    modules: 'bg-blue-100',
    materials: 'bg-green-100',
    exercises: 'bg-yellow-100',
    'overall progress': 'bg-primary-foreground',
  };

  const iconColor: Record<
    'modules' | 'materials' | 'exercises' | 'overall progress',
    string
  > = {
    modules: 'text-blue-500',
    materials: 'text-green-500',
    exercises: 'text-yellow-500',
    'overall progress': 'text-primary',
  };

  const Icon = icon;

  return (
    <Card className='lg:py-5 flex-row md:flex-col gap-4'>
      <CardHeader className='lg:px-5'>
        <div
          className={cn(
            'size-9 lg:size-10 flex items-center justify-center rounded-sm',
            iconBackground[label],
          )}
        >
          <Icon className={cn('size-5 md:size-6', iconColor[label])} />
        </div>
      </CardHeader>

      <CardContent className='lg:px-5'>
        <p className='capitalize text-sm lg:text-base font-semibold'>
          {label === 'overall progress' ? label : `Completed ${label}`}
        </p>

        {label === 'overall progress' ? (
          <p className='text-base lg:text-lg font-medium text-primary'>
            {percentage}%
          </p>
        ) : (
          <p className='text-xs lg:text-sm font-medium text-muted-foreground'>
            {count ? (
              <>
                <span className='text-base lg:text-lg'>{count.completed}</span>{' '}
                / {count.total} Total {label}
              </>
            ) : (
              '-'
            )}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export function OverviewCardSkeleton() {
  return (
    <Card className='col-span-1 md:col-span-3 xl:col-span-4 py-4 lg:py-6 gap-y-5 lg:gap-y-6'>
      <CardHeader className='px-4 lg:px-6'>
        <Skeleton className='h-8 w-58' />
      </CardHeader>

      <CardContent className='px-4 lg:px-6 grid md:grid-cols-2 gap-4 md:gap-5 xl:gap-6'>
        <Skeleton className='h-37 w-full' />
        <Skeleton className='h-37 w-full' />
        <Skeleton className='h-37 w-full' />
        <Skeleton className='h-37 w-full' />
      </CardContent>
    </Card>
  );
}

export function OverviewCard() {
  const { data, loading, error, retry } = useFetch<OverviewProgress>(
    '/progress',
    undefined,
  );

  const overview = Array.isArray(data) ? data[0] : data;

  return (
    <Card className='md:col-start-3 col-span-1 md:col-span-3 xl:col-span-4 py-4 lg:py-6 gap-y-5 lg:gap-y-6'>
      <CardHeader className='px-4 lg:px-6'>
        <CardTitle className='text-xl lg:text-2xl font-semibold'>
          Overview
        </CardTitle>
      </CardHeader>

      <CardContent className='px-4 lg:px-6 grid md:grid-cols-2 gap-4 md:gap-5 xl:gap-6'>
        <FetchBoundary
          loading={loading}
          error={error}
          onRetry={retry}
          skeleton={<OverviewCardSkeleton />}
          errorClassName='h-82 md:h-93 lg:h-96'
        >
          {!overview ? (
            <>
              <FileX className='size-6' />

              <p>No overview yet.</p>
            </>
          ) : (
            <>
              <StatCard
                icon={BookOpenText}
                label={'modules'}
                count={overview?.modules}
              />

              <StatCard
                icon={NotebookText}
                label={'materials'}
                count={overview?.materials}
              />

              <StatCard
                icon={FileCode2}
                label={'exercises'}
                count={overview?.exercises}
              />

              <StatCard
                icon={PieChart}
                label={'overall progress'}
                percentage={overview?.percentage}
              />
            </>
          )}
        </FetchBoundary>
      </CardContent>
    </Card>
  );
}
