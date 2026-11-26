import { StudentOnly } from '@/components/shared/student-only';

import {
  ModuleProgressSkeleton,
  ModulesProgress,
} from './components/modules-progress-card';
import { OverviewCard, OverviewCardSkeleton } from './components/overview-card';
import { ProfileCard } from './components/profile-card';
import {
  SubmissionsCard,
  SubmissionsCardSkeleton,
} from './components/submissions-card';

export default function Page() {
  return (
    <section className='container mx-auto py-8 lg:py-16 px-6 lg:px-16 grid md:grid-cols-5 xl:grid-cols-6 gap-6 xl:gap-8'>
      <ProfileCard />
      
      <StudentOnly
        fallback={
          <>
            <OverviewCardSkeleton />
            <ModuleProgressSkeleton />
            <SubmissionsCardSkeleton />
          </>
        }
      >
        <OverviewCard />
        <ModulesProgress />
        <SubmissionsCard />
      </StudentOnly>
    </section>
  );
}
