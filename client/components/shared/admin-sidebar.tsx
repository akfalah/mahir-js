'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@/components/ui/sidebar';

import { PublicLogo } from '@/components/shared/public-logo';

import {
  BookOpen,
  LayoutDashboard,
  Layers3,
  ListChecks,
  Users,
  FileCode2,
  ClipboardCheck,
} from 'lucide-react';

const sidebarGroups = [
  {
    label: 'Overview',
    items: [
      {
        title: 'Dashboard',
        href: '/admin',
        icon: LayoutDashboard,
      },
    ],
  },
  {
    label: 'Management',
    items: [
      {
        title: 'Users',
        href: '/admin/users',
        icon: Users,
      },
      {
        title: 'Modules',
        href: '/admin/modules',
        icon: Layers3,
      },
      {
        title: 'Materials',
        href: '/admin/materials',
        icon: BookOpen,
      },
      {
        title: 'Exercises',
        href: '/admin/exercises',
        icon: FileCode2,
      },
      {
        title: 'Test Cases',
        href: '/admin/test-cases',
        icon: ListChecks,
      },
    ],
  },
  {
    label: 'Evaluation',
    items: [
      {
        title: 'Submissions',
        href: '/admin/submissions',
        icon: ClipboardCheck,
      },
    ],
  },
];

function isActivePath(pathname: string, href: string) {
  if (href === '/admin') {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar
    collapsible='icon'
    >
      <SidebarHeader className='flex min-h-16 justify-center border-b p-2'>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size={'lg'}
              tooltip={'Mahir.js Admin'}
              className='h-12 gap-3 rounded-lg px-3 data-[active=true]:bg-primary data-[active=true]:text-primary-foreground group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-12 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0'
            >
              <PublicLogo
                variant={'with-text'}
                href={'/admin'}
              />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className='p-3 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:p-2'>
        {sidebarGroups.map((group) => (
          <SidebarGroup
            key={group.label}
            className='p-0 group-data-[collapsible=icon]:w-full'
          >
            <SidebarGroupLabel className='group-data-[collapsible=icon]:sr-only'>
              {group.label}
            </SidebarGroupLabel>

            <SidebarMenu className='gap-y-2 group-data-[collapsible=icon]:items-center'>
              {group.items.map((item) => {
                const isActive = isActivePath(pathname, item.href);

                return (
                  <SidebarMenuItem
                    key={item.href}
                    className='group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center'
                  >
                    <SidebarMenuButton
                      isActive={isActive}
                      tooltip={item.title}
                      render={<Link href={item.href} />}
                      className='h-10 gap-3 rounded-xl data-[active=true]:bg-primary data-[active=true]:text-primary-foreground data-[active=true]:hover:bg-primary data-[active=true]:hover:text-primary-foreground group-data-[collapsible=icon]:size-11 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0'
                    >
                      <item.icon className='size-4 shrink-0' />
                      <span className='group-data-[collapsible=icon]:hidden'>
                        {item.title}
                      </span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  );
}
