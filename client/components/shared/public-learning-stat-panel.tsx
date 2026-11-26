'use client';

import React from 'react';
import Link from 'next/link';

import { useAuthStore } from '@/stores/use-auth-store';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function PublicLearningStatPanel({
  children,
}: {
  children?: React.ReactNode;
}) {
  const { user, hasHydrated } = useAuthStore();
  const isStudent = hasHydrated && user?.role === 'STUDENT';

  return (
    <div className='order-1 md:order-2 md:col-span-2 flex flex-col gap-y-6 lg:gap-y-8'>
      {!hasHydrated ? (
        <Skeleton className='h-50 w-full' />
      ) : isStudent ? (
        children
      ) : !user ? (
        <Card className='py-6 gap-y-6'>
          <CardHeader className='px-6'>
            <CardTitle className='text-xl lg:text-2xl font-semibold'>
              Track Your Learning
            </CardTitle>
          </CardHeader>

          <CardContent className='px-6 flex flex-col gap-y-6'>
            <p className='text-xs lg:text-sm text-muted-foreground'>
              Sign in to see your overall progress and build a daily learning
              streak.
            </p>

            <div className='flex justify-center gap-x-3'>
              <Button
                variant={'outline'}
                className='w-20'
              >
                <Link href='/sign-in'>Sign In</Link>
              </Button>

              <Button className='w-20'>
                <Link href='/sign-up'>Sign Up</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : undefined}
    </div>
  );
}
