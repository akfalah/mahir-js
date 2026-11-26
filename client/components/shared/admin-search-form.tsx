'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import { Input } from '@/components/ui/input';

import { Search } from 'lucide-react';

export function AdminSearchForm({
  placeholder,
  onSearch,
}: {
  placeholder: string;
  onSearch: (value: string) => void;
}) {
  const [value, setValue] = useState('');

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSearch(value.trim());
      }}
      className='w-full lg:max-w-80'
    >
      <ButtonGroup className='w-full'>
        <Input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          className='bg-background'
        />

        <Button
          type={'submit'}
          variant={'outline'}
          aria-label='Search'
        >
          <Search />
        </Button>
      </ButtonGroup>
    </form>
  );
}
