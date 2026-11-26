'use client';

import Link from 'next/link';

import {
  LearningCardStatus,
  Material,
  MaterialProgress,
  Module,
} from '@/types';

import { useFetch } from '@/hooks/use-fetch';

import { getLearningStatuses } from '@/lib/helpers/get-learning-statuses';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';

import { FetchBoundary } from '@/components/shared/fetch-boundary';

import { ArrowRight, FileX, Lock, LucideIcon } from 'lucide-react';

const buttonConfig: Record<
  LearningCardStatus,
  {
    label: string;
    icon: LucideIcon;
    variant: 'tertiary' | 'default' | 'secondary';
  }
> = {
  completed: { label: 'Review', icon: ArrowRight, variant: 'tertiary' },
  'in-progress': { label: 'Continue', icon: ArrowRight, variant: 'default' },
  locked: { label: 'Locked', icon: Lock, variant: 'secondary' },
};

function ModuleRowsSkeleton() {
  return (
    <div className='flex flex-col gap-y-3 *:h-12 *:w-full'>
      <Skeleton />
      <Skeleton />
      <Skeleton />
    </div>
  );
}

export function ModuleProgressSkeleton() {
  return (
    <Card className='md:col-start-3 col-span-1 md:col-span-3 xl:col-span-4 py-4 lg:py-6 gap-y-5 lg:gap-y-6'>
      <CardHeader className='px-4 lg:px-6'>
        <Skeleton className='h-8 w-58' />
      </CardHeader>

      <CardContent className='px-4 lg:px-6'>
        <ModuleRowsSkeleton />
      </CardContent>
    </Card>
  );
}

export function ModulesProgress() {
  const modulesQuery = useFetch<Module[]>('/modules', {
    sortBy: 'order',
    orderBy: 'asc',
    limit: 100,
  });
  
  const materialsQuery = useFetch<Material[]>('/materials', { limit: 100 });
  const progressQuery = useFetch<MaterialProgress[]>('/progress/materials');

  const queries = [modulesQuery, materialsQuery, progressQuery];
  const loading = queries.some((query) => query.loading);
  const error = queries.find((query) => query.error)?.error ?? null;

  const retry = () => {
    queries.filter((query) => query.error).forEach((query) => query.retry());
  };

  const modules = modulesQuery.data ?? [];
  const materials = materialsQuery.data ?? [];

  const completedMaterialIds = new Set(
    (progressQuery.data ?? [])
      .filter((progress) => progress.isCompleted)
      .map((progress) => progress.materialId),
  );

  const rows = modules.map((item) => {
    const moduleMaterials = materials.filter((m) => m.moduleId === item.id);
    const completed = moduleMaterials.filter((m) =>
      completedMaterialIds.has(m.id),
    ).length;

    const total = moduleMaterials.length;

    return {
      item,
      isDone: total > 0 && completed === total,
      value: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  });

  const completedModuleIds = new Set(
    rows.filter((row) => row.isDone).map((row) => row.item.id),
  );

  const statuses = getLearningStatuses(modules, completedModuleIds, 'student');

  return (
    <Card className='md:col-start-3 col-span-1 md:col-span-3 xl:col-span-4 py-4 lg:py-6 gap-y-5 lg:gap-y-6'>
      <CardHeader className='px-4 lg:px-6'>
        <CardTitle className='text-xl lg:text-2xl font-semibold'>
          Learning Modules Progress
        </CardTitle>
      </CardHeader>

      <CardContent className='px-4 lg:px-6'>
        <FetchBoundary
          loading={loading}
          error={error}
          onRetry={retry}
          skeleton={<ModuleRowsSkeleton />}
          errorClassName='h-82 md:h-93 lg:h-96'
        >
          {rows.length === 0 ? (
            <>
              <FileX className='size-6' />

              <p>No modules yet.</p>
            </>
          ) : (
            rows.map(({ item, value }) => {
              const status = statuses.get(item.id) ?? 'locked';
              const { label, icon: Icon, variant } = buttonConfig[status];

              return (
                <div
                  key={item.id}
                  className='py-2 lg:py-3 px-3 lg:px-4 grid grid-cols-4 xl:grid-cols-6 gap-3 lg:gap-4 not-last:border-b'
                >
                  <div className='xl:col-span-2 flex items-center text-xs lg:text-sm xl:text-base font-semibold'>
                    {item.title}
                  </div>

                  <div className='col-span-3 xl:col-span-4 flex items-center justify-between'>
                    <div className='flex items-center gap-x-1 xl:gap-x-2'>
                      <Progress
                        value={value}
                        className='h-2 w-20 md:w-32 lg:w-40'
                      />

                      <p className='w-8 xl:w-13 text-right text-xs font-medium text-primary'>
                        {value}%
                      </p>
                    </div>

                    <Button
                      variant={variant}
                      render={<Link href={`/modules/${item.slug}`} />}
                      nativeButton={false}
                      disabled={status === 'locked'}
                      className='w-25 capitalize cursor-default'
                    >
                      {label}
                      <Icon />
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </FetchBoundary>
      </CardContent>
    </Card>
  );
}
