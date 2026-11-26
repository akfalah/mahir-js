'use client';

import { Exercise, Material } from '@/types';

import { useFetch } from '@/hooks/use-fetch';

import { Skeleton } from '@/components/ui/skeleton';

import { FetchBoundary } from '@/components/shared/fetch-boundary';
import { PublicBreadcrumb } from '@/components/shared/public-breadcrumb';

import { ExerciseBrief } from './exercise-brief';
import { ExerciseWorkspace } from './exercise-workspace';

function ExerciseDetailSkeleton() {
  return (
    <>
      <Skeleton className='h-5 w-xs' />

      <section className='grid grid-cols-1 md:grid-cols-5 gap-6 xl:gap-8'>
        <div className='md:col-span-2 flex flex-col gap-y-4 lg:gap-y-6'>
          <Skeleton className='h-40 w-full' />
          <Skeleton className='h-24 w-full' />
          <Skeleton className='h-20 w-full' />
          <Skeleton className='h-40 w-full' />
        </div>

        <div className='md:col-span-3 flex flex-col gap-y-4 lg:gap-y-6'>
          <Skeleton className='h-130 w-full' />
          <Skeleton className='h-9 w-full' />
        </div>
      </section>
    </>
  );
}

export function ExerciseDetail({
  materialSlug,
  exerciseSlug,
}: {
  materialSlug: string;
  exerciseSlug: string;
}) {
  const materialQuery = useFetch<Material>(`/materials/${materialSlug}`);
  const exerciseQuery = useFetch<Exercise>(`/exercises/${exerciseSlug}`);

  const queries = [materialQuery, exerciseQuery];

  const loading = queries.some((query) => query.loading);
  const error = queries.find((query) => query.error)?.error ?? null;

  // retry only the requests that failed
  const retry = () =>
    queries.filter((query) => query.error).forEach((query) => query.retry());

  const material = materialQuery.data;
  const exercise = exerciseQuery.data;

  return (
    <FetchBoundary
      loading={loading}
      error={error}
      onRetry={retry}
      skeleton={<ExerciseDetailSkeleton />}
    >
      {exercise && material?.module && (
        <>
          <PublicBreadcrumb
            items={[
              { label: 'Curriculum', href: '/modules' },
              {
                label: material.module.title,
                href: `/modules/${material.module.slug}`,
              },
              {
                label: material.title,
                href: `/modules/${material.module.slug}/${material.slug}`,
              },
              { label: exercise.title },
            ]}
          />

          <section className='grid grid-cols-1 md:grid-cols-5 gap-6 xl:gap-8'>
            <ExerciseBrief exercise={exercise} />

            <ExerciseWorkspace exercise={exercise} />
          </section>
        </>
      )}
    </FetchBoundary>
  );
}
