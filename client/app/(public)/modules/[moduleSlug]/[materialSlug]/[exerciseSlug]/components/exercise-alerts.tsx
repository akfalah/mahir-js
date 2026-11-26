'use client';

import Link from 'next/link';

import { useAuthStore } from '@/stores/use-auth-store';

import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

import { AlertTriangle, CircleAlert, CircleX, Lock } from 'lucide-react';

type Props = {
  notice: string | null;
  error: string | null;
  errorMessage: string | null;
};

export function ExerciseAlerts({ notice, error, errorMessage }: Props) {
  const { user, hasHydrated } = useAuthStore();

  return (
    <>
      {notice && (
        <Alert variant={'warning'}>
          <AlertTriangle />
          <AlertTitle>Oops!</AlertTitle>

          <AlertDescription>{notice}</AlertDescription>
        </Alert>
      )}

      {hasHydrated && !user && (
        <Alert>
          <Lock />
          <AlertTitle>Student access required</AlertTitle>

          <AlertDescription>
            You can read this study case, but you need to sign in as a student
            to run tests and submit your answer.
          </AlertDescription>

          <AlertAction>
            <Button
              size={'xs'}
              render={<Link href={'/sign-in'} />}
              nativeButton={false}
            >
              Sign in
            </Button>
          </AlertAction>
        </Alert>
      )}

      {error && (
        <Alert variant={'destructive'}>
          <CircleAlert />
          <AlertTitle>Error when running the code</AlertTitle>

          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {errorMessage && (
        <Alert variant={'destructive'}>
          <CircleX />
          <AlertTitle>Error</AlertTitle>

          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}
    </>
  );
}
