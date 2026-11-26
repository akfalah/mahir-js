'use client';

import Link from 'next/link';

import { useAuthStore } from '@/stores/use-auth-store';

import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';

import { PublicLogo } from '@/components/shared/public-logo';

export function PublicFooter() {
  const { user, hasHydrated } = useAuthStore();
  const isAdmin = hasHydrated && user?.role === 'ADMIN';

  return (
    <footer className='bottom-0 bg-background/70 border-t'>
      <div className='container mx-auto py-8 px-4 lg:px-16 w-full flex flex-col gap-y-6'>
        <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-y-4'>
          <PublicLogo
            variant={'with-text'}
            size={'lg'}
          />

          <nav className='flex flex-wrap items-center gap-4 text-muted-foreground *:hover:text-foreground *:transition-colors'>
            <Link href={'/'}>Home</Link>

            <Link href={'/modules'}>Curriculum</Link>

            {!hasHydrated ? (
              <Skeleton className='h-4 w-24' />
            ) : (
              <>
                {isAdmin && <Link href={'/admin'}>Admin Dashboard</Link>}

                {user && <Link href={'/profile'}>Profile</Link>}

                {!user && (
                  <>
                    <Link href={'/sign-in'}>Sign In</Link>

                    <Link href={'/sign-up'}>Sign Up</Link>
                  </>
                )}
              </>
            )}
          </nav>
        </div>

        <Separator />

        <div>
          <p className='text-xs text-muted-foreground'>
            © {new Date().getFullYear()} MahirJS Built for beginner JavaScript
            learners.
          </p>
        </div>
      </div>
    </footer>
  );
}
