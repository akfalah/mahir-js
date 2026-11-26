import { PublicLogo } from '@/components/shared/public-logo';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className='min-h-screen grid place-items-center bg-neutral-50 px-6 py-12'>
      <div className='w-full max-w-md flex flex-col items-center gap-y-8'>
        <PublicLogo
          variant={'with-text'}
          href={'/'}
        />

        {children}
      </div>
    </main>
  );
}
