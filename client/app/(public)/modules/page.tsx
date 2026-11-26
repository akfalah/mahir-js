import { PublicHeader } from '@/components/shared/public-header';
import { PublicLearningStatPanel } from '@/components/shared/public-learning-stat-panel';

import { LearningStreakCard } from './components/learning-streak-card';
import { ModuleTimeline } from './components/module-timeline';
import { OverallLearningProgressCard } from './components/overall-learning-progress-card';

export default function Page() {
  return (
    <>
      <PublicHeader
        title={'Learning Curriculum'}
        description={
          'Start with the first module and continue step by step. Each module contains short materials and practice challenges.'
        }
      />

      <section className='grid md:grid-cols-5 xl:grid-cols-6 gap-6 xl:gap-8'>
        <div className='order-2 md:order-1 md:col-span-3 xl:col-span-4'>
          <ModuleTimeline />
        </div>

        <PublicLearningStatPanel>
          <LearningStreakCard />

          <OverallLearningProgressCard />
        </PublicLearningStatPanel>
      </section>
    </>
  );
}
