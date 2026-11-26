import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function AuthCardSkeleton() {
  return (
    <Card className='w-full py-6 lg:py-8'>
      <CardHeader className='px-6 lg:px-8'>
        <Skeleton className='h-8 w-32' />
        <Skeleton className='h-4 w-64' />
      </CardHeader>

      <CardContent className='px-6 lg:px-8 flex flex-col gap-y-5'>
        <Skeleton className='h-9 w-full' />
        <Skeleton className='h-9 w-full' />
        <Skeleton className='h-9 w-full' />
      </CardContent>
    </Card>
  );
}
