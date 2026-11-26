'use client';

import { cn } from 'cn';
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
import { Separator } from '@/components/ui/separator';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';

import { PublicLogo } from '@/components/shared/public-logo';

import { LogOut, Menu, SlidersHorizontal, UserCircle } from 'lucide-react';

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Curriculum', href: '/modules' },
];

export function PublicNavbar() {
  const pathname = usePathname();
  const router = useRouter();

  const { user, signOut, hasHydrated } = useAuthStore();
  const isAdmin = user?.role === 'ADMIN';
  const initials = getInitials(user?.name);

  const handleSignOut = async () => {
    await signOut();
    router.push('/sign-in');
  };

  return (
    <div className='sticky top-0 z-50 h-20 flex items-center bg-background/70 backdrop-blur-sm border-b'>
      <div className='container mx-auto h-12 px-4 lg:px-16 flex items-center'>
        <div className='w-full flex items-center justify-between'>
          <PublicLogo variant={'with-text'} />

          <nav className='hidden md:flex items-center'>
            {navItems.map((navItem) => {
              const isActive =
                navItem.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(navItem.href);

              return (
                <Link
                  key={navItem.label}
                  href={navItem.href}
                  className={cn(
                    'py-2 px-3 hover:bg-secondary text-sm font-medium text-muted-foreground hover:text-foreground rounded-md transition-all cursor-default',
                    isActive && 'font-semibold text-foreground',
                  )}
                >
                  {navItem.label}
                </Link>
              );
            })}
          </nav>

          <div className='w-53 hidden md:flex items-center justify-end gap-x-3'>
            {!hasHydrated ? (
              <Skeleton className='h-9 w-53' />
            ) : user ? (
              <>
                <DropdownMenu>
                  <DropdownMenuTrigger>
                    <Avatar className='size-9 border'>
                      <AvatarImage
                        src={user.imageUrl}
                        alt={user.name}
                      />

                      <AvatarFallback className='bg-primary text-xs font-semibold text-primary-foreground'>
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
                            {user.name}
                          </span>

                          <span className='truncate text-xs font-normal text-muted-foreground'>
                            {user.email}
                          </span>
                        </div>
                      </DropdownMenuLabel>

                      <DropdownMenuSeparator />

                      <DropdownMenuItem
                        render={
                          <Link
                            href={isAdmin ? '/admin/profile' : '/profile'}
                          />
                        }
                      >
                        <UserCircle />
                        Profile
                      </DropdownMenuItem>

                      {isAdmin && (
                        <DropdownMenuItem render={<Link href={'/admin'} />}>
                          <SlidersHorizontal />
                          Admin Dashboard
                        </DropdownMenuItem>
                      )}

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
              </>
            ) : (
              <>
                <Button
                  variant={'outline'}
                  render={<Link href={'/sign-in'} />}
                  nativeButton={false}
                  className='w-24 text-xs'
                >
                  Sign In
                </Button>

                <Button
                  render={<Link href={'/sign-up'} />}
                  nativeButton={false}
                  className='w-24 text-xs'
                >
                  Sign Up
                </Button>
              </>
            )}
          </div>

          <div className='md:hidden'>
            <Sheet>
              <SheetTrigger>
                <Menu className='size-5' />
              </SheetTrigger>

              <SheetContent>
                <SheetHeader>
                  <PublicLogo variant={'text-only'} />
                </SheetHeader>

                <div className='px-4 flex flex-col gap-y-4'>
                  <nav className='flex flex-col gap-y-2'>
                    {navItems.map((navItem) => {
                      const isActive =
                        navItem.href === '/'
                          ? pathname === '/'
                          : pathname.startsWith(navItem.href);

                      return (
                        <SheetClose key={navItem.label}>
                          <Link
                            href={navItem.href}
                            className={cn(
                              'block py-2 px-3 hover:bg-secondary text-left text-xs font-medium text-muted-foreground hover:text-foreground rounded-lg transition-all cursor-default',
                              isActive && 'font-semibold text-foreground',
                            )}
                          >
                            {navItem.label}
                          </Link>
                        </SheetClose>
                      );
                    })}
                  </nav>

                  <Separator />

                  <div className='flex flex-col gap-y-2'>
                    <SheetClose>
                      <Button
                        variant={'outline'}
                        render={<Link href={'/sign-in'} />}
                        nativeButton={false}
                        className='w-full text-xs'
                      >
                        Sign In
                      </Button>
                    </SheetClose>

                    <SheetClose>
                      <Button
                        render={<Link href={'/sign-up'} />}
                        nativeButton={false}
                        className='w-full text-xs'
                      >
                        Sign Up
                      </Button>
                    </SheetClose>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </div>
  );
}
