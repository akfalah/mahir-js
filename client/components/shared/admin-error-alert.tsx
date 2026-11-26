import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

import { CircleX } from 'lucide-react';

export function AdminErrorAlert({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <Alert variant={'destructive'}>
      <CircleX className='size-6' />
      <AlertTitle>Error</AlertTitle>

      <AlertDescription className='text-muted-foreground!'>
        {message}
      </AlertDescription>

      {onRetry && (
        <AlertAction>
          <Button
            variant={'outline'}
            size={'sm'}
            onClick={onRetry}
          >
            Try again
          </Button>
        </AlertAction>
      )}
    </Alert>
  );
}
