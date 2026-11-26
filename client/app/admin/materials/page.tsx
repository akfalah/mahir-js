import { parseId } from '@/lib/helpers/parse-id';

import { PublicHeader } from '@/components/shared/public-header';

import { MaterialsTable } from './components/materials-table';

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ moduleId?: string }>;
}) {
  const { moduleId } = await searchParams;
  const initialModuleId = parseId(moduleId);
  
  return (
    <>
      <PublicHeader
        title='Materials'
        description='Manage the learning materials inside each module.'
      />

      <MaterialsTable
        key={initialModuleId ?? 'all'}
        initialModuleId={initialModuleId}
      />
    </>
  );
}
