import { safeNext } from '@/lib/helpers/auth-redirect';

import { AuthCardSkeleton } from '@/components/shared/auth-card-skeleton';
import { GuestOnly } from '@/components/shared/guest-only';

import { SignInForm } from './components/sign-in-form';

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const target = safeNext(next);

  return (
    <GuestOnly
      redirectTo={target}
      fallback={<AuthCardSkeleton />}
    >
      <SignInForm next={target} />
    </GuestOnly>
  );
}