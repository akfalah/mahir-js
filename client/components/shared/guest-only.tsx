'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';

import { getHomePath } from '@/lib/helpers/auth-redirect';

import { useAuthStore } from '@/stores/use-auth-store';

export function GuestOnly({
  children,
  fallback = null,
  redirectTo = null,
}: {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  redirectTo?: string | null;
}) {
  const router = useRouter();
  const { user, hasHydrated } = useAuthStore();

  // the cookie check prevents a redirect loop when the store still has a user
  // but the token already expired
  const signedIn = hasHydrated && !!user && !!Cookies.get('token');

  useEffect(() => {
    if (signedIn && user) router.replace(redirectTo ?? getHomePath(user.role));
  }, [signedIn, user, redirectTo, router]);

  if (!hasHydrated || signedIn) return <>{fallback}</>;

  return <>{children}</>;
}