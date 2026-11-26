import { parseId } from '@/lib/helpers/parse-id';

import { PublicHeader } from '@/components/shared/public-header';

import { SubmissionsTable } from './components/submissions-table';

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ userId?: string }>;
}) {
  const { userId } = await searchParams;

  const initialUserId = parseId(userId);

  return (
    <>
      <PublicHeader
        title='Submissions'
        description='Review what students submitted and how it was graded.'
      />

      <SubmissionsTable
        key={initialUserId}
        initialUserId={initialUserId}
      />
    </>
  );
}
