import { cn } from 'cn';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

import { ArrowLeft, CircleX, RefreshCw } from 'lucide-react';

type Props = {
  loading: boolean;
  error: string | null;
  onRetry?: () => void;
  skeleton: React.ReactNode;
  children: React.ReactNode;
  errorClassName?: string;
};

export function FetchBoundary({
  loading,
  error,
  onRetry,
  skeleton,
  children,
  errorClassName,
}: Props) {
  if (loading) return <>{skeleton}</>;

  if (error) {
    return (
      <>
        {onRetry ? (
          <Alert variant={'destructive'}>
            <CircleX className='size-6' />
            <AlertTitle>Error</AlertTitle>

            <AlertDescription className='text-muted-foreground!'>
              <p>{error}</p>

              <div className='flex items-center gap-x-3'>
                <Button
                  variant={'outline'}
                  size={'sm'}
                  onClick={() => window.history.back()}
                >
                  <ArrowLeft />
                  Go Back
                </Button>

                <Button
                  size={'sm'}
                  onClick={onRetry}
                >
                  <RefreshCw />
                  Try again
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        ) : (
          <div
            className={cn(
              'w-full flex flex-col items-center justify-center gap-y-2 lg:gap-y-3 text-center text-muted-foreground',
              errorClassName,
            )}
          >
            <CircleX className='size-6 text-destructive' />

            <p className='text-sm'>{error}</p>
          </div>
        )}
      </>
    );
  }

  return <>{children}</>;
}
