import React from 'react';

import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { TooltipProvider } from '@/components/ui/tooltip';

import { AdminLayoutSkeleton } from '@/components/shared/admin-layout-skeleton';
import { AdminSidebar } from '@/components/shared/admin-sidebar';
import { AdminNavbar } from '@/components/shared/admin-navbar';
import { RoleOnly } from '@/components/shared/role-only';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleOnly
      role='ADMIN'
      fallback={<AdminLayoutSkeleton />}
    >
      <TooltipProvider>
        <SidebarProvider
          style={
            {
              '--sidebar-width': '18rem',
              '--sidebar-width-icon': '4.5rem',
            } as React.CSSProperties
          }
        >
          <AdminSidebar />

          <SidebarInset className='bg-neutral-50'>
            <AdminNavbar />

            <main className='container mx-auto w-full max-w-8xl py-8 lg:py-16 px-6 lg:px-16 flex flex-col gap-y-6 lg:gap-y-8 bg-neutral-50'>
              {children}
            </main>
          </SidebarInset>
        </SidebarProvider>
      </TooltipProvider>
    </RoleOnly>
  );
}
