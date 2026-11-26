import { Outcome } from '@/types';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import { PublicTestResultCard } from '@/components/shared/public-test-result-card';

const titles: Record<Outcome['source'], string> = {
  run: 'Run Result',
  submit: 'Submission Result',
  passed: 'Your Passed Submission',
};

export function ExerciseResult({ result }: { result: Outcome }) {
  const passed = result.testResults.filter((r) => r.status === 'PASSED').length;

  return (
    <Card className='py-4 lg:py-6 gap-y-4 lg:gap-y-6'>
      <CardHeader className='px-4 lg:px-6 flex items-center justify-between'>
        <CardTitle className='text-base lg:text-lg font-semibold'>
          {titles[result.source]}
        </CardTitle>

        <Badge
          variant={
            passed === result.testResults.length ? 'success' : 'destructive'
          }
        >
          {passed} / {result.testResults.length}
        </Badge>
      </CardHeader>

      <CardContent className='px-4 lg:px-6 flex flex-col gap-y-3 lg:gap-y-4'>
        {result.testResults.map((item, index) => (
          <PublicTestResultCard
            key={item.testCaseId}
            result={item}
            number={index + 1}
          />
        ))}
      </CardContent>
    </Card>
  );
}
