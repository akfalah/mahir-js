'use client';

import { cn } from 'cn';

import { LearningStreak } from '@/types';

import { useFetch } from '@/hooks/use-fetch';

import { useAuthStore } from '@/stores/use-auth-store';

import { addDays } from '@/lib/helpers/add-days';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

import { FetchBoundary } from '@/components/shared/fetch-boundary';

import { Check, Flame } from 'lucide-react';

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

type DayState = 'done' | 'today' | 'idle';

const cellClass: Record<DayState, string> = {
  done: 'bg-primary text-white border-primary',
  today: 'bg-transparent border-primary ring-2 ring-primary/25',
  idle: 'bg-muted border-border',
};

function buildWeek(today: string, activeDates: string[]) {
  const active = new Set(activeDates);
  const todayIndex = new Date(`${today}T00:00:00Z`).getUTCDay(); // 0 = Sun

  return DAY_LABELS.map((label, index) => {
    const date = addDays(today, index - todayIndex);

    const state: DayState = active.has(date)
      ? 'done'
      : date === today
        ? 'today'
        : 'idle';

    return { label, date, state };
  });
}

function getMessage({ currentStreak, today, activeDates }: LearningStreak) {
  if (currentStreak === 0) return 'Start your streak today';

  if (activeDates.includes(today)) return 'Keep it up!';

  return 'Submit today to keep it going';
}

function StreakSkeleton() {
  return (
    <div className='flex flex-col gap-y-6'>
      <div className='flex gap-x-4'>
        <Skeleton className='size-12 lg:size-14 shrink-0 rounded-lg' />

        <div className='flex flex-col gap-y-2'>
          <Skeleton className='h-6 w-20' />
          <Skeleton className='h-4 w-36' />
        </div>
      </div>

      <div className='grid grid-cols-7 gap-2 lg:gap-3'>
        {DAY_LABELS.map((label) => (
          <div
            key={label}
            className='flex flex-col items-center gap-y-1 lg:gap-y-2'
          >
            <p className='text-[10px] lg:text-xs font-medium text-muted-foreground'>
              {label}
            </p>

            <Skeleton className='size-7 lg:size-8 rounded-sm lg:rounded-md' />
          </div>
        ))}
      </div>
    </div>
  );
}

function StreakContent({ streak }: { streak: LearningStreak }) {
  const week = buildWeek(streak.today, streak.activeDates);

  return (
    <div className='flex flex-col gap-y-6'>
      <div className='flex gap-x-4'>
        <div className='size-12 lg:size-14 shrink-0 flex items-center justify-center bg-orange-200 text-orange-600 rounded-lg'>
          <Flame className='size-6 lg:size-8' />
        </div>

        <div className='flex flex-col gap-y-0.5'>
          <p className='text-lg font-semibold'>
            {streak.currentStreak} {streak.currentStreak === 1 ? 'Day' : 'Days'}
          </p>

          <span className='text-xs font-medium text-muted-foreground'>
            {getMessage(streak)}
          </span>
        </div>
      </div>

      <div className='grid grid-cols-7 gap-2 lg:gap-3'>
        {week.map(({ label, date, state }) => (
          <div
            key={date}
            className='flex flex-col items-center gap-y-1 lg:gap-y-2'
          >
            <p className='text-[10px] lg:text-xs font-medium text-muted-foreground'>
              {label}
            </p>

            <div
              className={cn(
                'size-7 lg:size-8 flex items-center justify-center border rounded-sm lg:rounded-md',
                cellClass[state],
              )}
            >
              {state === 'done' && <Check className='size-5 lg:size-6' />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LearningStreakCard() {
  const { user, hasHydrated } = useAuthStore();
  const isStudent = hasHydrated && user?.role === 'STUDENT';

  const { data, loading, error, retry } = useFetch<LearningStreak>(
    '/learning-streak',
    undefined,
    { enabled: isStudent },
  );

  // guests and admins don't have a streak
  if (hasHydrated && !isStudent) return null;

  return (
    <Card className='py-6 gap-y-6'>
      <CardHeader className='px-6'>
        <CardTitle className='text-xl lg:text-2xl font-semibold'>
          Learning Streak
        </CardTitle>
      </CardHeader>

      <CardContent className='px-6'>
        <FetchBoundary
          loading={!hasHydrated || loading}
          error={error}
          onRetry={retry}
          skeleton={<StreakSkeleton />}
        >
          {data && <StreakContent streak={data} />}
        </FetchBoundary>
      </CardContent>
    </Card>
  );
}
