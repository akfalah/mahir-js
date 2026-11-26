'use client';

import {
  Label,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  RadialBar,
  RadialBarChart,
} from 'recharts';

import { OverviewProgress } from '@/types';

import { useFetch } from '@/hooks/use-fetch';

import { useAuthStore } from '@/stores/use-auth-store';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, type ChartConfig } from '@/components/ui/chart';
import { Skeleton } from '@/components/ui/skeleton';

import { FetchBoundary } from '@/components/shared/fetch-boundary';
import { FileX } from 'lucide-react';

const chartConfig = {
  value: { label: 'Progress' },
} satisfies ChartConfig;

function ProgressRing({ value }: { value: number }) {
  const chartData = [{ name: 'progress', value, fill: 'var(--primary)' }];

  return (
    <ChartContainer
      config={chartConfig}
      className='shrink-0 aspect-square size-31'
    >
      <RadialBarChart
        data={chartData}
        startAngle={90}
        endAngle={-360}
        innerRadius={50}
        outerRadius={60}
      >
        <PolarGrid
          gridType='circle'
          radialLines={false}
          stroke='none'
          className='first:fill-muted last:fill-background'
          polarRadius={[60, 50]}
        />

        <PolarAngleAxis
          type='number'
          domain={[0, 100]}
          tick={false}
        />

        <RadialBar
          dataKey='value'
          background
          cornerRadius={10}
        />

        <PolarRadiusAxis
          tick={false}
          tickLine={false}
          axisLine={false}
        >
          <Label
            content={({ viewBox }) => {
              if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                return (
                  <text
                    x={viewBox.cx}
                    y={viewBox.cy}
                    textAnchor='middle'
                    dominantBaseline='middle'
                  >
                    <tspan
                      x={viewBox.cx}
                      y={viewBox.cy}
                      className='fill-foreground text-base font-semibold'
                    >
                      {value}%
                    </tspan>
                  </text>
                );
              }
            }}
          />
        </PolarRadiusAxis>
      </RadialBarChart>
    </ChartContainer>
  );
}

function StatRow({
  label,
  count,
}: {
  label: string;
  count?: { completed: number; total: number };
}) {
  return (
    <div className='flex items-center justify-between text-xs font-medium'>
      <span>{label}</span>

      <span>{count ? `${count.completed} / ${count.total}` : '–'}</span>
    </div>
  );
}

function OverallProgressSkeleton() {
  return (
    <div className='w-full flex flex-col items-center lg:items-start justify-center lg:flex-row gap-4'>
      <Skeleton className='size-31 shrink-0 rounded-full' />

      <div className='flex-1 w-full lg:py-3 flex flex-col gap-y-3 *:h-4'>
        <Skeleton />
        <Skeleton />
        <Skeleton />
      </div>
    </div>
  );
}

export function OverallLearningProgressCard() {
  const { user, hasHydrated } = useAuthStore();
  const isStudent = hasHydrated && user?.role === 'STUDENT';

  const { data, loading, error, retry } = useFetch<OverviewProgress>(
    '/progress',
    undefined,
    { enabled: isStudent },
  );

  const overview = Array.isArray(data) ? data[0] : data;

  return (
    <Card className='py-6 gap-y-6'>
      <CardHeader className='px-6'>
        <CardTitle className='text-xl lg:text-2xl font-semibold'>
          Overall Learning Progress
        </CardTitle>
      </CardHeader>

      <CardContent className='px-6 flex flex-col items-center lg:items-start justify-center lg:flex-row gap-4'>
        <FetchBoundary
          loading={!hasHydrated || loading}
          error={error}
          onRetry={retry}
          skeleton={<OverallProgressSkeleton />}
          errorClassName='h-53 lg:h-31 text-muted-foreground'
        >
          {!overview ? (
            <>
              <FileX className='size-6' />

              <p>No overview yet.</p>
            </>
          ) : (
            <>
              <ProgressRing value={overview?.percentage ?? 0} />

              <div className='w-full flex-1 lg:py-3 flex flex-col gap-y-3'>
                <StatRow
                  label='Module(s)'
                  count={overview?.modules}
                />
                <StatRow
                  label='Material(s)'
                  count={overview?.materials}
                />
                <StatRow
                  label='Exercise(s)'
                  count={overview?.exercises}
                />
              </div>
            </>
          )}
        </FetchBoundary>
      </CardContent>
    </Card>
  );
}
