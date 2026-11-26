import Link from 'next/link';

import { Button } from '@/components/ui/button';

import { ArrowRight } from 'lucide-react';

export function LandingpageActions() {
  return (
    <div className='flex flex-row justify-center gap-x-3'>
      <Button
        variant={'outline'}
        size={'lg'}
        nativeButton={false}
        render={<Link href={'/sign-up'} />}
      >
        Create Account
      </Button>

      <Button
        size={'lg'}
        nativeButton={false}
        render={<Link href={'/modules'} />}
      >
        Start Learning
        <ArrowRight />
      </Button>
    </div>
  );
}
