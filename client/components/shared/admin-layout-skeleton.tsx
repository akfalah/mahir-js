import { Skeleton } from '@/components/ui/skeleton';

// items per sidebar group (Overview, Management, Evaluation), as in AdminSidebar
const sidebarGroups = [1, 5, 1];

export function AdminLayoutSkeleton() {
  return (
    <div
      className='flex min-h-screen'
      aria-busy='true'
      aria-label='Loading admin dashboard'
    >
      {/* the real sidebar is an off-canvas drawer on mobile, so hide this one too */}
      <aside className='hidden md:flex w-68 shrink-0 flex-col border-r bg-sidebar'>
        <div className='min-h-16 p-2 flex items-center border-b'>
          <Skeleton className='h-10 w-40 mx-3' />
        </div>

        <div className='p-3 flex flex-col '>
          {sidebarGroups.map((count, groupIndex) => (
            <div
              key={groupIndex}
              className='flex flex-col gap-y-2'
            >
              <Skeleton className='h-6 w-full' />

              {Array.from({ length: count }, (_, index) => (
                <Skeleton
                  key={index}
                  className='h-10 w-full rounded-xl'
                />
              ))}
            </div>
          ))}
        </div>
      </aside>

      <div className='flex-1 min-w-0 flex flex-col bg-neutral-50'>
        <div className='container mx-auto h-16 px-4 lg:px-16 flex items-center justify-between border-b bg-background'>
          <Skeleton className='h-8 w-40' />

          <div className='flex items-center gap-x-3'>
            <Skeleton className='h-7 w-25' />
            <Skeleton className='size-9 rounded-full' />
          </div>
        </div>

        <main className='container mx-auto w-full max-w-8xl py-8 lg:py-16 px-6 lg:px-16 flex flex-col gap-y-8 lg:gap-y-12'>
          <div className='flex flex-col gap-y-2'>
            <Skeleton className='h-10 w-56' />
            <Skeleton className='h-5 w-80 max-w-full' />
          </div>

          <div className='flex flex-col gap-y-6'>
            <div className='flex items-center justify-between gap-3'>
              <Skeleton className='h-8 w-full md:max-w-80' />
              <Skeleton className='h-8 w-30' />
            </div>

            <Skeleton className='h-96 w-full rounded-xl' />
          </div>
        </main>
      </div>
    </div>
  );
}
