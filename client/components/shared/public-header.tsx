import React from 'react';
import { cn } from 'cn';

export function PublicHeader({
  title,
  description,
  badge,
  badgePosition = 'side',
}: {
  title: string;
  description?: string;
  badge?: React.ReactNode;
  badgePosition?: 'top' | 'side';
}) {
  return (
    <section className='flex flex-col gap-y-4'>
      <div
        className={cn(
          'flex gap-4',
          badgePosition === 'side' ? 'flex-row items-center' : 'flex-col',
        )}
      >
        {badge && (
          <div
            className={cn(
              'flex items-center gap-x-3',
              badgePosition === 'side' ? 'order-2' : 'order-1',
            )}
          >
            {badge}
          </div>
        )}

        <h1
          className={cn(
            'text-3xl lg:text-4xl font-bold',
            badgePosition === 'side' ? 'order-1' : 'order-2',
          )}
        >
          {title}
        </h1>
      </div>

      {description && (
        <p className='font-medium text-justify text-muted-foreground'>
          {description}
        </p>
      )}
    </section>
  );
}
