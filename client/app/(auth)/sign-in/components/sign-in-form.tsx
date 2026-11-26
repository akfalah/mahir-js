'use client';

import { useState } from 'react';
import Link from 'next/link';
import { isAxiosError } from 'axios';

import { signIn } from '@/lib/auth';
import { EMAIL_PATTERN } from '@/lib/constants/auth';
import { getApiErrorMessage } from '@/lib/get-api-error-message';

import { useAuthStore } from '@/stores/use-auth-store';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';

import { PublicFieldError } from '@/components/shared/public-field-error';
import { PublicPasswordInput } from '@/components/shared/public-password-input';

import { CircleAlert } from 'lucide-react';

export function SignInForm({ next }: { next: string | null }) {
  const setUser = useAuthStore((state) => state.setUser);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const errors = {
    email: EMAIL_PATTERN.test(email.trim()) ? null : 'Enter a valid email',
    password: password === '' ? 'Enter your password' : null,
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);

    if (errors.email || errors.password) return;

    setSubmitting(true);
    setError(null);

    try {
      const { user } = await signIn(email.trim().toLowerCase(), password);

      // GuestOnly redirects as soon as the user is in the store,
      // so the button keeps spinning until the page changes
      setUser({ ...user, imageUrl: user.imageUrl ?? undefined });
    } catch (e) {
      setError(
        isAxiosError(e) && e.response?.status === 401
          ? 'Incorrect email or password.'
          : getApiErrorMessage(e),
      );
      setSubmitting(false);
    }
  };

  return (
    <Card className='w-full py-6 lg:py-8'>
      <CardHeader className='px-6 lg:px-8'>
        <CardTitle className='text-2xl font-semibold'>Sign in</CardTitle>

        <CardDescription>
          Welcome back. Pick up your JavaScript learning where you left off.
        </CardDescription>
      </CardHeader>

      <CardContent className='px-6 lg:px-8'>
        <form
          onSubmit={handleSubmit}
          noValidate
          className='flex flex-col gap-y-5'
        >
          {error && (
            <Alert variant={'destructive'}>
              <CircleAlert />
              <AlertTitle>Couldn&apos;t sign you in</AlertTitle>

              <AlertDescription className='text-muted-foreground!'>
                {error}
              </AlertDescription>
            </Alert>
          )}

          <Field>
            <FieldLabel htmlFor='sign-in-email'>Email</FieldLabel>

            <Input
              id='sign-in-email'
              type='email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete='email'
              autoFocus
              aria-invalid={submitted && !!errors.email}
            />

            <PublicFieldError message={submitted && errors.email} />
          </Field>

          <Field>
            <FieldLabel htmlFor='sign-in-password'>Password</FieldLabel>

            <PublicPasswordInput
              id='sign-in-password'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete='current-password'
              aria-invalid={submitted && !!errors.password}
            />

            <PublicFieldError message={submitted && errors.password} />
          </Field>

          <Button
            type='submit'
            disabled={submitting}
            className='w-full'
          >
            {submitting && <Spinner />}
            Sign in
          </Button>

          <p className='text-center text-sm text-muted-foreground'>
            New here?{' '}
            <Link
              href={
                next ? `/sign-up?next=${encodeURIComponent(next)}` : '/sign-up'
              }
              className='font-medium text-primary hover:underline'
            >
              Create an account
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
