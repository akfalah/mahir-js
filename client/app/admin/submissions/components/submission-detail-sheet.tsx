'use client';

import { Submission } from '@/types';

import { useFetch } from '@/hooks/use-fetch';

import { formattedDate } from '@/lib/helpers/formatted-date';

import { Badge } from '@/components/ui/badge';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';

import { FetchBoundary } from '@/components/shared/fetch-boundary';
import { PublicCodeEditor } from '@/components/shared/public-code-editor';
import { PublicTestResultCard } from '@/components/shared/public-test-result-card';

import { statusVariant } from './status-variant';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: Submission | null; // the row; stays set while the sheet animates closed
};

export function SubmissionDetailSheet({ open, onOpenChange, item }: Props) {
  const { data, loading, error, retry } = useFetch<Submission>(
    `/submissions/${item?.id ?? 0}`,
    undefined,
    { enabled: open && item !== null },
  );

  const results = [...(data?.testResults ?? [])].sort((a, b) => a.id - b.id);
  const passed = results.filter((result) => result.status === 'PASSED').length;

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
    >
      <SheetContent
        side={'right'}
        showCloseButton={false}
        className='w-full gap-0 p-0 sm:max-w-md'
      >
        {item && (
          <>
            <SheetHeader className='border-b pr-12 text-left'>
              <div className='flex items-center gap-x-2'>
                <SheetTitle>Submission #{item.id}</SheetTitle>

                <Badge variant={statusVariant[item.status]}>
                  {item.status}
                </Badge>
              </div>

              <SheetDescription>
                {item.user?.name} ({item.user?.email}) · {item.exercise?.title}{' '}
                · {formattedDate(item.createdAt)}
              </SheetDescription>
            </SheetHeader>

            <div className='flex flex-1 flex-col gap-y-6 overflow-y-auto p-4'>
              {item.errorMessage && (
                <p className='text-sm text-destructive'>{item.errorMessage}</p>
              )}

              <div className='flex flex-col gap-y-2'>
                <p className='font-semibold'>Submitted Code</p>

                <PublicCodeEditor
                  value={item.code}
                  height={'auto'}
                  maxHeight={'320px'}
                  readOnly
                />
              </div>

              <div className='flex flex-col gap-y-3'>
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
                >
                  {data &&
                    (results.length === 0 ? (
                      <p className='text-sm text-muted-foreground'>
                        No test results (the submission may still be grading).
                      </p>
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
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
