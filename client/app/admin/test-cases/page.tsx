import { parseId } from '@/lib/helpers/parse-id';

import { PublicHeader } from '@/components/shared/public-header';

import { TestCasesTable } from './components/test-cases-table';

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ exerciseId?: string }>;
}) {
  const { exerciseId } = await searchParams;
  const initialExerciseId = parseId(exerciseId);

  return (
    <>
      <PublicHeader
        title='Test Cases'
        description='Manage the inputs and expected results used to grade each exercise.'
      />

      <TestCasesTable
        key={initialExerciseId ?? 'all'}
        initialExerciseId={initialExerciseId}
      />
    </>
  );
}
