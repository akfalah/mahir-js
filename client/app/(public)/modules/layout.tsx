import React from 'react';

export default function ModulesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <section className='container mx-auto py-8 lg:py-16 px-6 lg:px-16 flex flex-col gap-y-8 lg:gap-y-12'>
      {children}
    </section>
  );
}
