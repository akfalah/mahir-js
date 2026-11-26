import React from 'react';

import { PublicFooter } from '@/components/shared/public-footer';
import { PublicNavbar } from '@/components/shared/public-navbar';

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <PublicNavbar />

      <main className='flex-1 bg-neutral-50'>{children}</main>

      <PublicFooter />
    </>
  );
}
