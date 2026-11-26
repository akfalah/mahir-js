'use client';

import { useState } from 'react';
import { cn } from 'cn';

import { Submission, SubmissionStatus } from '@/types';

import { useFetch } from '@/hooks/use-fetch';

import { formattedDate } from '@/lib/helpers/formatted-date';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';

import { FetchBoundary } from '@/components/shared/fetch-boundary';
import { PublicCodeEditor } from '@/components/shared/public-code-editor';
import { PublicTestResultCard } from '@/components/shared/public-test-result-card';

import { ChevronDown, Clock, Eye, FileX } from 'lucide-react';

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

type Props = {
  item: Submission;
  expanded: boolean;
  onToggle: () => void;
};

export function SubmissionCardSkeleton() {
  return <Skeleton className='h-28 w-full' />;
}

export function SubmissionCard({ item, expanded, onToggle }: Props) {
  const [hasOpened, setHasOpened] = useState(false);

  const { data, loading, error, retry } = useFetch<Submission>(
    `/submissions/${item.id}`,
    undefined,
    { enabled: expanded, keepPrevious: true },
  );

  if (expanded && !hasOpened) setHasOpened(true);

  const results = [...(data?.testResults ?? [])].sort((a, b) => a.id - b.id);
  const passed = results.filter((r) => r.status === 'PASSED').length;

  return (
    <Card
      key={item.id}
      className='lg:py-6'
    >
      <CardContent className='lg:px-6 flex flex-col gap-y-4'>
        <div className='flex justify-between'>
          <div className='flex flex-col gap-y-3'>
            <div className='flex flex-col md:flex-row md:items-center gap-2'>
              <Badge variant={'tertiary'}>Submission #{item.id}</Badge>

              <Badge variant={statusConfig[item.status]}>{item.status}</Badge>
            </div>

            <p className='text-base lg:text-lg font-semibold'>
              {item.exercise?.title}
            </p>
          </div>

          <div className='flex flex-col items-end gap-y-3'>
            <div className='flex items-center gap-x-2 text-muted-foreground'>
              <Clock className='size-3 lg:size-4' />

              <p className='text-xs font-medium'>
                {formattedDate(item.createdAt)}
              </p>
            </div>

            <Button
              variant={'secondary'}
              onClick={onToggle}
              aria-expanded={expanded}
              className='w-36 transition-all'
            >
              <Eye />
              {expanded ? 'Hide Detail' : 'View Detail'}
              <ChevronDown
                className={cn('transition-transform', expanded && 'rotate-180')}
              />
            </Button>
          </div>
        </div>

        <div
          inert={!expanded}
          className={cn(
            'grid transition-[grid-template-rows,opacity] duration-300 ease-in-out motion-reduce:transition-none',
            expanded
              ? 'grid-rows-[1fr] opacity-100'
              : 'grid-rows-[0fr] opacity-0',
          )}
        >
          <div className='overflow-hidden'>
            <div className='pt-4 flex flex-col gap-y-5 lg:gap-y-6'>
              <Separator />

              {item.errorMessage && (
                <p className='text-sm text-destructive'>{item.errorMessage}</p>
              )}

              <div className='flex flex-col gap-y-2 lg:gap-y-3'>
                <p className='font-semibold'>Submitted Code</p>

                {hasOpened && (
                  <PublicCodeEditor
                    value={item.code}
                    readOnly
                    height='auto'
                    maxHeight='320px'
                  />
                )}
              </div>

              <div className='flex flex-col gap-y-3 lg:gap-y-4'>
                <div className='flex items-center justify-between'>
                  <p className='font-semibold'>Test Result(s)</p>

                  {results.length > 0 && (
                    <Badge
                      variant={
                        passed === results.length ? 'success' : 'destructive'
                      }
                    >
                      {passed} / {results.length}
                    </Badge>
                  )}
                </div>

                <FetchBoundary
                  loading={loading}
                  error={error}
                  onRetry={retry}
                  skeleton={<Skeleton className='h-40 w-full' />}
                  errorClassName='h-62 md:h-80 lg:h-84'
                >
                  {data &&
                    (results.length === 0 ? (
                      <>
                        <FileX className='size-6' />

                        <p>No test result found.</p>
                      </>
                    ) : (
                      results.map((result, index) => (
                        <PublicTestResultCard
                          key={result.id}
                          result={result}
                          number={index + 1}
                        />
                      ))
                    ))}
                </FetchBoundary>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
