import { cn } from 'cn';

import { CheckpointResult, TestResultStatus } from '@/types';

import {
  CircleAlert,
  CircleCheck,
  CircleX,
  Clock,
  LucideIcon,
} from 'lucide-react';

const resultConfig: Record<
  TestResultStatus,
  { icon: LucideIcon; className: string }
> = {
  PASSED: { icon: CircleCheck, className: 'text-green-600' },
  FAILED: { icon: CircleX, className: 'text-destructive' },
  ERROR: { icon: CircleAlert, className: 'text-destructive' },
  PENDING: { icon: Clock, className: 'text-muted-foreground' },
};

function InlineCode({ text }: { text: string }) {
  return (
    <>
      {text.split('`').map((part, index) =>
        index % 2 === 1 ? (
          <code
            key={index}
            className='font-mono font-semibold'
          >
            {part}
          </code>
        ) : (
          part
        ),
      )}
    </>
  );
}

function Row({ label, value }: { label: string; value: string | null }) {
  return (
    <>
      <span className='text-muted-foreground'>{label}:</span>
      <code className='font-mono font-semibold'>{value ?? '–'}</code>
    </>
  );
}

export function PublicTestResultCard({
  result,
  number,
}: {
  result: CheckpointResult;
  number: number;
}) {
  const { icon: Icon, className } = resultConfig[result.status];

  return (
    <div className='py-2 lg:py-3 px-3 lg:px-4 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 bg-card border rounded-lg shadow-xs'>
      <Icon className={cn('size-5 lg:size-6', className)} />

      <p className={cn('text-sm lg:text-base font-semibold', className)}>
        Checkpoint {number}
      </p>

      <div className='col-start-2 flex flex-col gap-y-3 lg:gap-y-4'>
        <p>
          <InlineCode text={result.description} />
        </p>

        <div className='p-2 lg:p-3 grid grid-cols-[auto_1fr] gap-3 font-medium bg-accent rounded-md'>
          <Row
            label='Expected'
            value={result.expected}
          />

          <Row
            label='Received'
            value={result.received}
          />
        </div>

        {result.failureMessage && (
          <p className='text-sm text-destructive'>{result.failureMessage}</p>
        )}
      </div>
    </div>
  );
}
