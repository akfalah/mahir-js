'use client';

import { useState } from 'react';

import { useUpdateProfile } from '@/hooks/use-update-profile';

import { getInitials } from '@/lib/helpers/get-initials';

import { useAuthStore } from '@/stores/use-auth-store';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

import { ChangePasswordDialog } from './change-password-dialog';
import { EditableField } from './editable-field';

import { Camera, KeyRound, Mail, User } from 'lucide-react';

function ProfileCardSkeleton() {
  return (
    <Card className='md:col-span-2 md:row-span-3 h-fit py-4 lg:py-6 gap-y-5 lg:gap-y-6'>
      <CardHeader className='px-4 lg:px-6'>
        <Skeleton className='h-8 w-58' />
      </CardHeader>

      <CardContent className='px-4 lg:px-6 flex flex-col items-center gap-y-4 lg:gap-y-5'>
        <Skeleton className='size-40 rounded-full' />

        <div className='w-full grid grid-cols-[auto_1fr] gap-y-1 gap-x-3'>
          <Skeleton className='size-11 lg:size-12 row-span-2' />
          <Skeleton className='h-4 w-full' />
          <Skeleton className='h-6 w-full' />
        </div>

        <div className='w-full grid grid-cols-[auto_1fr] gap-y-1 gap-x-3'>
          <Skeleton className='size-11 lg:size-12 row-span-2' />
          <Skeleton className='h-4 w-full' />
          <Skeleton className='h-6 w-full' />
        </div>

        <Skeleton className='h-8 w-full' />
      </CardContent>
    </Card>
  );
}

export function ProfileCard() {
  const { user, hasHydrated } = useAuthStore();
  const updateProfile = useUpdateProfile();

  const [imageOpen, setImageOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);

  const initials = getInitials(user?.name);

  if (!hasHydrated && !user) {
    return <ProfileCardSkeleton />;
  }

  return (
    <>
      <Card className='md:col-span-2 md:row-span-3 h-fit py-4 lg:py-6 gap-y-5 lg:gap-y-6'>
        <CardHeader className='px-4 lg:px-6'>
          <CardTitle className='text-xl lg:text-2xl font-semibold'>
            Profile
          </CardTitle>
        </CardHeader>

        <CardContent className='px-4 lg:px-6 flex flex-col items-center gap-y-4 lg:gap-y-5'>
          <div className='relative'>
            <Avatar className='size-32 lg:size-40 after:border-4 after:border-primary-foreground'>
              <AvatarImage
                src={user?.imageUrl}
                alt={user?.name}
              />

              <AvatarFallback className='text-xl lg:text-2xl font-semibold'>
                {initials}
              </AvatarFallback>
            </Avatar>

            <Button
              variant={'tertiary'}
              size={'icon-lg'}
              className='absolute bottom-1 right-2 rounded-full'
              onClick={() => setImageOpen(true)}
              aria-label='Change profile picture'
            >
              <Camera />
            </Button>
          </div>

          <EditableField
            icon={User}
            iconClassName='bg-primary-foreground text-primary'
            label='Full Name'
            value={user?.name ?? ''}
            onSave={(name) => updateProfile({ name }, 'Name updated')}
          />

          <EditableField
            icon={Mail}
            iconClassName='bg-yellow-100 text-yellow-500'
            label='Email'
            type='email'
            value={user?.email ?? ''}
            onSave={(email) => updateProfile({ email }, 'Email updated')}
          />

          <Button
            variant={'outline'}
            onClick={() => setPasswordOpen(true)}
            className='w-full'
          >
            Change Password <KeyRound />
          </Button>
        </CardContent>
      </Card>

      <ChangePasswordDialog
        open={passwordOpen}
        onOpenChange={setPasswordOpen}
      />
    </>
  );
}
