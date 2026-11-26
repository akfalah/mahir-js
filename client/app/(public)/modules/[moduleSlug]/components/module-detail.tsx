'use client';

import { Exercise, ExerciseProgress, MaterialProgress, Module } from '@/types';

import { useFetch } from '@/hooks/use-fetch';

import { useAuthStore } from '@/stores/use-auth-store';

import { getLearningStatuses } from '@/lib/helpers/get-learning-statuses';

import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

import { FetchBoundary } from '@/components/shared/fetch-boundary';
import { PublicBreadcrumb } from '@/components/shared/public-breadcrumb';
import { PublicHeader } from '@/components/shared/public-header';
import {
  PublicLearningCard,
  PublicLearningCardSkeleton,
} from '@/components/shared/public-learning-card';
import { PublicLearningStatPanel } from '@/components/shared/public-learning-stat-panel';

import { ModuleStatCard } from './module-stat-card';

import { FileX } from 'lucide-react';

function ModuleDetailSkeleton() {
  return (
    <>
      <Skeleton className='h-5 w-xs' />

      <Skeleton className='h-48 w-full' />

      <div className='grid md:grid-cols-5 xl:grid-cols-6 gap-6 xl:gap-8'>
        <div className='order-2 md:order-1 md:col-span-3 xl:col-span-4 flex flex-col gap-y-6 xl:gap-y-8'>
          <div className='flex items-end justify-between'>
            <Skeleton className='h-7 lg:h-8 w-44 lg:w-52' />

            <Skeleton className='h-4 w-29' />
          </div>

          <div>
            <PublicLearningCardSkeleton />

            <PublicLearningCardSkeleton />

            <PublicLearningCardSkeleton />
          </div>
        </div>

        <Skeleton className='order-1 md:order-2 md:col-span-2 h-50 w-full' />
      </div>
    </>
  );
}

export function ModuleDetail({ slug }: { slug: string }) {
  const { user, hasHydrated } = useAuthStore();
  const isStudent = hasHydrated && user?.role === 'STUDENT';
  const viewer = user ? (user.role === 'ADMIN' ? 'admin' : 'student') : 'guest';

  const moduleQuery = useFetch<Module>(`/modules/${slug}`);

  // only students have progress
  const exercisesQuery = useFetch<Exercise[]>(
    '/exercises',
    { limit: 100 },
    { enabled: isStudent },
  );

  const exerciseProgressQuery = useFetch<ExerciseProgress[]>(
    '/progress/exercises',
    undefined,
    { enabled: isStudent },
  );

  const materialProgressQuery = useFetch<MaterialProgress[]>(
    '/progress/materials',
    undefined,
    { enabled: isStudent },
  );

  const queries = [
    moduleQuery,
    exercisesQuery,
    exerciseProgressQuery,
    materialProgressQuery,
  ];

  const loading = !hasHydrated || queries.some((query) => query.loading);
  const error = queries.find((query) => query.error)?.error ?? null;

  // retry only the requests that failed
  const retry = () =>
    queries.filter((query) => query.error).forEach((query) => query.retry());

  const moduleData = moduleQuery.data;
  const exercises = exercisesQuery.data ?? [];

  const materials = [...(moduleData?.materials ?? [])].sort(
    (a, b) => a.order - b.order,
  );

  const completedMaterialIds = new Set(
    (materialProgressQuery.data ?? [])
      .filter((progress) => progress.isCompleted)
      .map((progress) => progress.materialId),
  );

  const completedExerciseIds = new Set(
    (exerciseProgressQuery.data ?? [])
      .filter((progress) => progress.isCompleted)
      .map((progress) => progress.exerciseId),
  );

  const total = materials.length;
  const completed = materials.filter((material) =>
    completedMaterialIds.has(material.id),
  ).length;

  const remaining = total - completed;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  const getMaterialProgress = (materialId: number) => {
    const materialExercises = exercises.filter(
      (exercise) => exercise.materialId === materialId,
    );

    const done = materialExercises.filter((exercise) =>
      completedExerciseIds.has(exercise.id),
    ).length;

    const count = materialExercises.length;

    return {
      completed: done,
      total: count,
      value: count > 0 ? Math.round((done / count) * 100) : 0,
    };
  };

  const statuses = getLearningStatuses(materials, completedMaterialIds, viewer);

  return (
    <FetchBoundary
      loading={loading}
      error={error}
      onRetry={retry}
      skeleton={<ModuleDetailSkeleton />}
    >
      {moduleData && (
        <>
          <PublicBreadcrumb
            items={[
              { label: 'Curriculum', href: '/modules' },
              { label: moduleData.title },
            ]}
          />

          <PublicHeader
            title={moduleData.title}
            description={moduleData.description}
            badge={
              <Badge variant={'tertiary'}>Module {moduleData.order}</Badge>
            }
          />

          <section className='grid md:grid-cols-5 xl:grid-cols-6 gap-6 xl:gap-8'>
            <div className='order-2 md:order-1 md:col-span-3 xl:col-span-4 flex flex-col gap-y-6 xl:gap-y-8'>
              <div className='flex items-end justify-between'>
                <h2 className='text-xl lg:text-2xl font-semibold'>
                  Learning Materials
                </h2>

                <span className='text-xs font-medium text-muted-foreground'>
                  {materials.length} Materials Available
                </span>
              </div>

              {materials.length === 0 && (
                <div className='flex flex-col items-center justify-center gap-y-2 lg:gap-y-3 text-center text-muted-foreground'>
                  <FileX className='size-6' />

                  <p>No materials yet.</p>
                </div>
              )}

              <div>
                {materials.map((item) => {
                  const progress = isStudent
                    ? getMaterialProgress(item.id)
                    : undefined;

                  return (
                    <PublicLearningCard
                      key={item.id}
                      label={'material'}
                      order={item.order}
                      title={item.title}
                      status={statuses.get(item.id)}
                      description={item.description}
                      href={`/modules/${moduleData.slug}/${item.slug}`}
                      progress={progress}
                      continueLabel={
                        progress?.completed === 0 ? 'Start Learning' : undefined
                      }
                    />
                  );
                })}
              </div>
            </div>

            <PublicLearningStatPanel>
              {isStudent && (
                <ModuleStatCard
                  total={total}
                  completed={completed}
                  remaining={remaining}
                  percentage={percentage}
                />
              )}
            </PublicLearningStatPanel>
          </section>
        </>
      )}
    </FetchBoundary>
  );
}
