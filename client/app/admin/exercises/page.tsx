import { parseId } from '@/lib/helpers/parse-id';

import { PublicHeader } from '@/components/shared/public-header';

import { ExercisesTable } from './components/exercises-table';

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ materialId?: string }>;
}) {
  const { materialId } = await searchParams;
  const initialMaterialId = parseId(materialId);

  return (
    <>
      <PublicHeader title='Exercises' />

      <ExercisesTable
        key={initialMaterialId ?? 'all'}
        initialMaterialId={initialMaterialId}
      />
    </>
  );
}
