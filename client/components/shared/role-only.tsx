'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { useAuthStore } from '@/stores/use-auth-store';

import { Role } from '@/types';

// where each role belongs; adjust to your routes
const HOME: Record<Role, string> = {
  ADMIN: '/admin',
  STUDENT: '/profile',
};

export function RoleOnly({
  role,
  children,
  fallback = null,
}: {
  role: Role;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const router = useRouter();
  const { user, hasHydrated } = useAuthStore();

  useEffect(() => {
    if (!hasHydrated) return;

    if (!user) router.replace('/sign-in');
    else if (user.role !== role) router.replace(HOME[user.role]);
  }, [hasHydrated, user, role, router]);

  if (!hasHydrated || user?.role !== role) return <>{fallback}</>;

  return <>{children}</>;
}
