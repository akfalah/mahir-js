import { Exercise } from '@/types';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardTitle } from '@/components/ui/card';

import { PublicHeader } from '@/components/shared/public-header';

import { Lightbulb } from 'lucide-react';

function SampleTestCase({ exercise }: { exercise: Exercise }) {
  const sample = exercise.testCases?.[0];

  if (!sample) return null;

  // ["age"] -> `17`, ["a", "b"] -> `3, 5`
  const inputText = (exercise.parameterNames ?? [])
    .map((name) => JSON.stringify(sample.input[name]))
    .join(', ');

  const expectedText = JSON.stringify(Object.values(sample.expected)[0]);

  return (
    <Card className='py-4 lg:py-6'>
      <CardTitle className='px-4 lg:px-6'>Sample Test Case</CardTitle>

      <CardContent className='px-4 lg:px-6 flex flex-col gap-y-2 lg:gap-y-4'>
        <p>{sample.description}</p>

        <div className='p-2 lg:p-3 grid grid-cols-[auto_1fr] gap-3 font-medium bg-muted rounded-md'>
          <span className='text-muted-foreground'>Input:</span>
          <code className='font-mono font-semibold'>{inputText}</code>

          <span className='text-muted-foreground'>Expected:</span>
          <code className='font-mono font-semibold'>{expectedText}</code>
        </div>
      </CardContent>
    </Card>
  );
}

export function ExerciseBrief({ exercise }: { exercise: Exercise }) {
  const parameters = (exercise.parameterNames ?? []).join(', ');

  return (
    <div className='md:col-span-2 h-fit flex flex-col gap-y-4 lg:gap-y-6'>
      <PublicHeader
        title={exercise.title}
        description={exercise.description}
        badge={<Badge variant={'tertiary'}>Exercise {exercise.order}</Badge>}
      />

      <div className='px-2 lg:px-4 flex flex-col gap-y-1.5 lg:gap-y-3'>
        <p className='text-base lg:text-lg font-semibold'>Requirements</p>

        <div className='p-2 lg:p-3 grid grid-cols-[auto_1fr] gap-3 font-medium'>
          <span className='text-muted-foreground'>Function Name:</span>
          <code className='font-mono font-semibold'>
            {exercise.functionName}({parameters})
          </code>

          <span className='text-muted-foreground'>Parameter:</span>
          <code className='font-mono font-semibold'>{parameters}</code>
        </div>
      </div>

      {exercise.hint && (
        <Alert
          variant={'warning'}
          className='w-fit lg:w-full'
        >
          <Lightbulb />
          <AlertTitle>Hint</AlertTitle>

          <AlertDescription className='max-w-84 text-justify'>
            {exercise.hint}
          </AlertDescription>
        </Alert>
      )}

      <SampleTestCase exercise={exercise} />
    </div>
  );
}
