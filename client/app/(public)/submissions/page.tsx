import { StudentOnly } from '@/components/shared/student-only';

import {
  SubmissionList,
  SubmissionListSkeleton,
} from './components/submission-list';

export default function Page() {
  return (
    <section className='container mx-auto py-8 lg:py-16 px-6 lg:px-16 flex flex-col gap-y-8 lg:gap-y-12'>
      <StudentOnly fallback={<SubmissionListSkeleton />}>
        <SubmissionList />
      </StudentOnly>
    </section>
  );
}
