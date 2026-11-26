'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

import { useAuthStore } from '@/stores/use-auth-store';

import { getInitials } from '@/lib/helpers/get-initials';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SidebarTrigger } from '@/components/ui/sidebar';

import { Home, LogOut, PanelLeft, UserCircle } from 'lucide-react';
import { Skeleton } from '../ui/skeleton';

type PageMeta = {
  title: string;
};

function getPageMeta(pathname: string): PageMeta {
  if (pathname === '/admin') return { title: 'Dashboard' };

  if (pathname.startsWith('/admin/profile')) return { title: 'Profile' };

  if (pathname.startsWith('/admin/users')) return { title: 'Users' };

  if (pathname.startsWith('/admin/modules')) return { title: 'Modules' };

  if (pathname.startsWith('/admin/materials')) return { title: 'Materials' };

  if (pathname.startsWith('/admin/exercises')) return { title: 'Exercises' };

  if (pathname.startsWith('/admin/test-cases')) return { title: 'Test Cases' };

  if (pathname.startsWith('/admin/submissions')) {
    return {
      title: 'Submissions',
    };
  }

  return { title: 'Admin Panel' };
}

function AdminNavbarSkeleton() {
  return (
    <div className='sticky top-0 z-50 min-h-16 flex items-center bg-background/70 backdrop-blur-sm border-b'>
      <div className='container mx-auto h-12 px-4 lg:px-16 flex items-center'>
        <div className='w-full flex items-center justify-between *:h-8'>
          <Skeleton className='w-48' />
          <Skeleton className='w-40' />
        </div>
      </div>
    </div>
  );
}

export function AdminNavbar() {
  const pathname = usePathname();
  const router = useRouter();

  const { user, hasHydrated, signOut } = useAuthStore();
  const initials = getInitials(user?.name);

  const pageMeta = getPageMeta(pathname);

  const handleSignOut = async () => {
    await signOut();
    router.push('/sign-in');
  };

  if (!hasHydrated) return <AdminNavbarSkeleton />;

  return (
    <div className='sticky top-0 z-50 min-h-16 flex items-center bg-background/70 backdrop-blur-sm border-b'>
      <div className='container mx-auto h-12 px-4 lg:px-16 flex items-center'>
        <div className='w-full flex items-center justify-between'>
          <div className='flex items-center gap-x-2'>
            <SidebarTrigger>
              <PanelLeft />
            </SidebarTrigger>

            <p className='truncate text-lg font-semibold leading-none'>
              {pageMeta.title}
            </p>
          </div>

          <div className='flex shrink-0 items-center gap-x-3'>
            <Button
              variant={'tertiary'}
              size={'sm'}
              render={<Link href='/' />}
              nativeButton={false}
              className='text-xs'
            >
              <Home />

              <span className='hidden sm:inline'>View Site</span>
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger>
                <Avatar className='size-9 border'>
                  <AvatarImage
                    src={user?.imageUrl}
                    alt={user?.name}
                  />

                  <AvatarFallback className='text-xs font-semibold'>
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align={'end'}
                className='w-56'
              >
                <DropdownMenuGroup>
                  <DropdownMenuLabel>
                    <div className='flex flex-col gap-y-1'>
                      <span className='truncate text-sm font-semibold'>
                        {user?.name}
                      </span>

                      <span className='truncate text-xs font-normal text-muted-foreground'>
                        {user?.email}
                      </span>
                    </div>
                  </DropdownMenuLabel>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem render={<Link href={'/admin/profile'} />}>
                    <UserCircle />
                    Profile
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    variant={'destructive'}
                    onClick={handleSignOut}
                  >
                    <LogOut />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </div>
  );
}
