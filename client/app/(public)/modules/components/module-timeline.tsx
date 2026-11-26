'use client';

import { Material, MaterialProgress, Module } from '@/types';

import { useFetch } from '@/hooks/use-fetch';

import { useAuthStore } from '@/stores/use-auth-store';

import { getLearningStatuses } from '@/lib/helpers/get-learning-statuses';

import { Skeleton } from '@/components/ui/skeleton';

import { FetchBoundary } from '@/components/shared/fetch-boundary';
import {
  PublicLearningCard,
  PublicLearningCardSkeleton,
} from '@/components/shared/public-learning-card';

import { FileX } from 'lucide-react';

function ModuleTimelineSkeleton() {
  return (
    <div className='flex flex-col gap-y-6 xl:gap-y-8'>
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
  );
}

export function ModuleTimeline() {
  const { user, hasHydrated } = useAuthStore();
  const isStudent = hasHydrated && user?.role === 'STUDENT';
  const viewer = user ? (user.role === 'ADMIN' ? 'admin' : 'student') : 'guest';

  const modulesQuery = useFetch<Module[]>('/modules', {
    sortBy: 'order',
    orderBy: 'asc',
    limit: 100,
  });

  // only students have progress
  const materialsQuery = useFetch<Material[]>(
    '/materials',
    { limit: 100 },
    { enabled: isStudent },
  );

  const progressQuery = useFetch<MaterialProgress[]>(
    '/progress/materials',
    undefined,
    { enabled: isStudent },
  );

  const queries = [modulesQuery, materialsQuery, progressQuery];
  const loading = !hasHydrated || queries.some((query) => query.loading);
  const error = queries.find((query) => query.error)?.error ?? null;
  const retry = () => queries.forEach((query) => query.retry());

  const modules = modulesQuery.data ?? [];
  const materials = materialsQuery.data ?? [];

  const completedMaterialIds = new Set(
    (progressQuery.data ?? [])
      .filter((progress) => progress.isCompleted)
      .map((progress) => progress.materialId),
  );

  const getModuleProgress = (moduleId: number) => {
    const moduleMaterials = materials.filter((m) => m.moduleId === moduleId);
    const completed = moduleMaterials.filter((m) =>
      completedMaterialIds.has(m.id),
    ).length;
    const total = moduleMaterials.length;

    return {
      completed,
      total,
      value: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  };

  const completedModuleIds = new Set(
    modules
      .filter((item) => {
        const { completed, total } = getModuleProgress(item.id);
        return total > 0 && completed === total;
      })
      .map((item) => item.id),
  );

  const statuses = getLearningStatuses(modules, completedModuleIds, viewer);

  return (
    <FetchBoundary
      loading={loading}
      error={error}
      onRetry={retry}
      skeleton={<ModuleTimelineSkeleton />}
      errorClassName='min-h-screen'
    >
      {modules.length === 0 ? (
        <>
          <FileX className='size-6' />

          <p>No modules yet.</p>
        </>
      ) : (
        <div className='flex flex-col gap-y-6 xl:gap-y-8'>
          <div className='flex items-end justify-between'>
            <h2 className='text-xl lg:text-2xl font-semibold'>
              Learning Modules
            </h2>

            <span className='text-xs font-medium text-muted-foreground'>
              {modules.length} Modules Available
            </span>
          </div>

          <div>
            {modules.map((item) => {
              const progress = isStudent
                ? getModuleProgress(item.id)
                : undefined;

              return (
                <PublicLearningCard
                  key={item.id}
                  label={'module'}
                  order={item.order}
                  title={item.title}
                  description={item.description}
                  status={statuses.get(item.id)}
                  href={`/modules/${item.slug}`}
                  progress={progress}
                  continueLabel={
                    progress?.completed === 0 ? 'Start Learning' : undefined
                  }
                />
              );
            })}
          </div>
        </div>
      )}
    </FetchBoundary>
  );
}
