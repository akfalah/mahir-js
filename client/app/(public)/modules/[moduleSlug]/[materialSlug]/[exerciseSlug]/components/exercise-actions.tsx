'use client';

import { useState } from 'react';

import { useAuthStore } from '@/stores/use-auth-store';

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

import { Play, RotateCcw, Send } from 'lucide-react';

type Props = {
  running: boolean;
  submitting: boolean;
  canReset: boolean;
  isEmpty: boolean;
  onReset: () => void;
  onRun: () => void;
  onSubmit: () => void;
};

export function ExerciseActions({
  running,
  submitting,
  canReset,
  isEmpty,
  onReset,
  onRun,
  onSubmit,
}: Props) {
  const isStudent = useAuthStore((state) => state.user?.role === 'STUDENT');

  const [resetOpen, setResetOpen] = useState(false);

  const busy = running || submitting;

  return (
    <>
      <div className='w-full grid md:grid-cols-3 gap-3 lg:gap-4'>
        <Button
          variant={'outline'}
          onClick={() => setResetOpen(true)}
          disabled={busy || !canReset}
        >
          <RotateCcw />
          Reset Code
        </Button>

        <Button
          variant={'tertiary'}
          onClick={onRun}
          disabled={busy || isEmpty}
        >
          {running ? <Spinner /> : <Play />}
          {running ? 'Running' : 'Run Code'}
        </Button>

        <Button
          onClick={onSubmit}
          disabled={!isStudent || busy || isEmpty}
        >
          {submitting ? <Spinner /> : <Send />}
          {submitting ? 'Grading' : 'Submit Code'}
        </Button>
      </div>

      <AlertDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset your code?</AlertDialogTitle>

            <AlertDialogDescription>
              Your code will go back to the starter code. This can&apos;t be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <Button
              variant={'outline'}
              onClick={() => setResetOpen(false)}
            >
              Cancel
            </Button>

            <Button
              variant={'destructive'}
              onClick={() => {
                onReset();
                setResetOpen(false);
              }}
            >
              Reset Code
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
