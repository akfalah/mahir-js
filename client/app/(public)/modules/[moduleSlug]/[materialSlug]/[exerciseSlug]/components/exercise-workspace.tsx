'use client';

import { Exercise, PassedSubmission } from '@/types';

import { useCodeDraft } from '@/hooks/use-code-draft';
import { useExerciseRunner } from '@/hooks/use-exercise-runner';
import { usePassedSubmission } from '@/hooks/use-passed-submission';

import { Skeleton } from '@/components/ui/skeleton';

import { PublicCodeEditor } from '@/components/shared/public-code-editor';

import { ExerciseActions } from './exercise-actions';
import { ExerciseAlerts } from './exercise-alerts';
import { ExerciseResult } from './exercise-result';
import { useAuthStore } from '@/stores/use-auth-store';

function WorkspaceContent({
  exercise,
  draftKey,
  passedSubmission,
}: {
  exercise: Exercise;
  draftKey: string;
  passedSubmission: PassedSubmission | null;
}) {
  const draft = useCodeDraft(
    draftKey,
    exercise.starterCode ?? '',
    passedSubmission?.code ?? null,
  );

  const runner = useExerciseRunner(exercise.id, passedSubmission);

  const handleReset = () => {
    draft.reset();
    runner.clearFeedback(); // the old results belong to the old code
  };

  return (
    <div className='md:col-span-3 flex flex-col gap-y-4 lg:gap-y-6'>
      <PublicCodeEditor
        key={draft.editorKey}
        value={draft.code}
        onChange={draft.setCode}
      />

      <div className='flex flex-col gap-y-3 lg:gap-y-4'>
        <ExerciseActions
          running={runner.running}
          submitting={runner.submitting}
          canReset={draft.isModified}
          isEmpty={draft.code.trim() === ''}
          onReset={handleReset}
          onRun={() => runner.run(draft.code)}
          onSubmit={() => runner.submit(draft.code)}
        />

        <ExerciseAlerts
          notice={runner.notice}
          error={runner.error}
          errorMessage={runner.result?.errorMessage ?? null}
        />
      </div>

      {runner.result && <ExerciseResult result={runner.result} />}
    </div>
  );
}

export function ExerciseWorkspace({ exercise }: { exercise: Exercise }) {
  const { user, hasHydrated } = useAuthStore();

  const studentId = hasHydrated && user?.role === 'STUDENT' ? user.id : null;
  const passed = usePassedSubmission(exercise.id, studentId);

  // wait until we know who the user is and have their passed code
  if (!hasHydrated || !passed.loaded) {
    return (
      <div className='md:col-span-3'>
        <Skeleton className='h-105 w-full' />
      </div>
    );
  }

  const draftKey = `draft:${user?.id ?? 'guest'}:${exercise.id}`;

  // key: a different user or exercise starts from a clean state
  return (
    <WorkspaceContent
      key={draftKey}
      draftKey={draftKey}
      exercise={exercise}
      passedSubmission={passed.passed}
    />
  );
}
