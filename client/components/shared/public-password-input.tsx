'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import { Eye, EyeOff } from 'lucide-react';

export function PublicPasswordInput(
  props: Omit<React.ComponentProps<typeof Input>, 'type'>,
) {
  const [visible, setVisible] = useState(false);

  return (
    <div className='flex gap-x-2'>
      <Input
        {...props}
        type={visible ? 'text' : 'password'}
      />

      <Button
        type='button'
        variant='outline'
        size='icon'
        aria-label={visible ? 'Hide password' : 'Show password'}
        onClick={() => setVisible((value) => !value)}
      >
        {visible ? <EyeOff /> : <Eye />}
      </Button>
    </div>
  );
}
