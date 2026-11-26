'use client';

import { ExerciseProgress, Material } from '@/types';

import { useFetch } from '@/hooks/use-fetch';

import { useAuthStore } from '@/stores/use-auth-store';

import { getLearningStatuses } from '@/lib/helpers/get-learning-statuses';

import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';

import { FetchBoundary } from '@/components/shared/fetch-boundary';
import { PublicBreadcrumb } from '@/components/shared/public-breadcrumb';
import { PublicHeader } from '@/components/shared/public-header';
import { PublicMaterialContent } from '@/components/shared/public-material-content';
import {
  PublicLearningCard,
  PublicLearningCardSkeleton,
} from '@/components/shared/public-learning-card';

import { FileX } from 'lucide-react';

function MaterialDetailSkeleton() {
  return (
    <>
      <Skeleton className='h-5 w-xs' />

      <Skeleton className='h-48 w-full' />

      <Skeleton className='h-80' />

      <div className='flex flex-col gap-y-6 xl:gap-y-8'>
        <div className='flex items-end justify-between'>
          <Skeleton className='h-7 lg:h-8 w-44 lg:w-52' />

          <Skeleton className='h-4 w-29' />
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8'>
          <PublicLearningCardSkeleton showIconRail={false} />

          <PublicLearningCardSkeleton showIconRail={false} />
        </div>
      </div>
    </>
  );
}

export function MaterialDetail({ slug }: { slug: string }) {
  const { user, hasHydrated } = useAuthStore();
  const isStudent = hasHydrated && user?.role === 'STUDENT';
  const viewer = user ? (user.role === 'ADMIN' ? 'admin' : 'student') : 'guest';

  const materialQuery = useFetch<Material>(`/materials/${slug}`);

  // only students have progress
  const progressQuery = useFetch<ExerciseProgress[]>(
    '/progress/exercises',
    undefined,
    { enabled: isStudent },
  );

  const queries = [materialQuery, progressQuery];

  const loading = !hasHydrated || queries.some((query) => query.loading);
  const error = queries.find((query) => query.error)?.error ?? null;

  // retry only the requests that failed
  const retry = () =>
    queries.filter((query) => query.error).forEach((query) => query.retry());

  const material = materialQuery.data;

  const exercises = [...(material?.exercises ?? [])].sort(
    (a, b) => a.order - b.order,
  );

  const completedExerciseIds = new Set(
    (progressQuery.data ?? [])
      .filter((progress) => progress.isCompleted)
      .map((progress) => progress.exerciseId),
  );

  const statuses = getLearningStatuses(exercises, completedExerciseIds, viewer);

  return (
    <FetchBoundary
      loading={loading}
      error={error}
      onRetry={retry}
      skeleton={<MaterialDetailSkeleton />}
    >
      {material?.module && (
        <>
          <PublicBreadcrumb
            items={[
              { label: 'Curriculum', href: '/modules' },
              {
                label: material.module.title,
                href: `/modules/${material.module.slug}`,
              },
              { label: material.title },
            ]}
          />

          <PublicHeader
            title={material.title}
            description={material.description}
            badge={<Badge variant={'tertiary'}>Part {material.order}</Badge>}
          />

          <Separator />

          <PublicMaterialContent content={material.content} />

          <Separator />

          <div className='flex flex-col gap-y-6 xl:gap-y-8'>
            <div className='flex items-end justify-between'>
              <h2 className='text-xl lg:text-2xl font-semibold'>
                Code Exercises
              </h2>

              <span className='text-xs font-medium text-muted-foreground'>
                {exercises.length} Exercises Available
              </span>
            </div>

            {exercises.length === 0 && (
              <div className='flex flex-col items-center justify-center gap-y-2 lg:gap-y-3 text-center text-muted-foreground'>
                <FileX className='size-6' />

                <p>No materials yet.</p>
              </div>
            )}

            <div className='grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8'>
              {exercises.map((item) => (
                <PublicLearningCard
                  key={item.id}
                  showIconRail={false}
                  showBadgeIcon={true}
                  label='exercise'
                  order={item.order}
                  title={item.title}
                  status={statuses.get(item.id)}
                  description={item.description}
                  href={`/modules/${material.module?.slug}/${material.slug}/${item.slug}`}
                  continueLabel={'Start Solving'}
                  reviewLabel={'Review Your Code'}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </FetchBoundary>
  );
}
