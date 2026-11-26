'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { signIn, signUp } from '@/lib/auth';
import { EMAIL_PATTERN, MIN_PASSWORD_LENGTH } from '@/lib/constants/auth';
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
import { toast } from '@/components/ui/toast';

import { PublicFieldError } from '@/components/shared/public-field-error';
import { PublicPasswordInput } from '@/components/shared/public-password-input';

import { CircleAlert } from 'lucide-react';

export function SignUpForm({ next }: { next: string | null }) {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const signInHref = next
    ? `/sign-in?next=${encodeURIComponent(next)}`
    : '/sign-in';

  const errors = {
    name: name.trim() === '' ? 'Enter your name' : null,
    email: EMAIL_PATTERN.test(email.trim()) ? null : 'Enter a valid email',
    password:
      password.length >= MIN_PASSWORD_LENGTH
        ? null
        : `At least ${MIN_PASSWORD_LENGTH} characters`,
    confirm: confirm === password ? null : 'Passwords do not match',
  };

  const hasErrors = Object.values(errors).some(Boolean);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);

    if (hasErrors) return;

    setSubmitting(true);
    setFormError(null);
    setEmailError(null);

    const credentials = { email: email.trim().toLowerCase(), password };

    try {
      await signUp({ name: name.trim(), ...credentials });
    } catch (e) {
      const message = getApiErrorMessage(e);

      // "Email already exists" belongs under the email field
      if (message.toLowerCase().includes('email')) setEmailError(message);
      else setFormError(message);

      setSubmitting(false);
      return;
    }

    try {
      const { user } = await signIn(credentials.email, credentials.password);

      // GuestOnly redirects as soon as the user is in the store
      setUser({ ...user, imageUrl: user.imageUrl ?? undefined });
    } catch {
      // the account exists but the automatic sign-in failed
      toast.add({
        type: 'success',
        description: 'Account created. Please sign in.',
      });
      router.replace(signInHref);
    }
  };

  return (
    <Card className='w-full py-6 lg:py-8'>
      <CardHeader className='px-6 lg:px-8'>
        <CardTitle className='text-2xl font-semibold'>
          Create your account
        </CardTitle>

        <CardDescription>
          Start learning JavaScript step by step, with instant feedback.
        </CardDescription>
      </CardHeader>

      <CardContent className='px-6 lg:px-8'>
        <form
          onSubmit={handleSubmit}
          noValidate
          className='flex flex-col gap-y-5'
        >
          {formError && (
            <Alert variant={'destructive'}>
              <CircleAlert />
              <AlertTitle>Couldn&apos;t create your account</AlertTitle>

              <AlertDescription className='text-muted-foreground!'>
                {formError}
              </AlertDescription>
            </Alert>
          )}

          <Field>
            <FieldLabel htmlFor='sign-up-name'>Full name</FieldLabel>

            <Input
              id='sign-up-name'
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete='name'
              autoFocus
              aria-invalid={submitted && !!errors.name}
            />

            <PublicFieldError message={submitted && errors.name} />
          </Field>

          <Field>
            <FieldLabel htmlFor='sign-up-email'>Email</FieldLabel>

            <Input
              id='sign-up-email'
              type='email'
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setEmailError(null);
              }}
              autoComplete='email'
              aria-invalid={(submitted && !!errors.email) || !!emailError}
            />

            <PublicFieldError
              message={(submitted && errors.email) || emailError}
            />
          </Field>

          <Field>
            <FieldLabel htmlFor='sign-up-password'>Password</FieldLabel>

            <PublicPasswordInput
              id='sign-up-password'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete='new-password'
              aria-invalid={submitted && !!errors.password}
            />

            <PublicFieldError message={submitted && errors.password} />

            <p className='text-xs text-muted-foreground'>
              At least {MIN_PASSWORD_LENGTH} characters.
            </p>
          </Field>

          <Field>
            <FieldLabel htmlFor='sign-up-confirm'>Confirm password</FieldLabel>

            <PublicPasswordInput
              id='sign-up-confirm'
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete='new-password'
              aria-invalid={submitted && !!errors.confirm}
            />

            <PublicFieldError message={submitted && errors.confirm} />
          </Field>

          <Button
            type='submit'
            disabled={submitting}
            className='w-full'
          >
            {submitting && <Spinner />}
            Create account
          </Button>

          <p className='text-center text-sm text-muted-foreground'>
            Already have an account?{' '}
            <Link
              href={signInHref}
              className='font-medium text-primary hover:underline'
            >
              Sign in
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
