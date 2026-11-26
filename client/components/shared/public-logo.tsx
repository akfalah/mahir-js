import { cn } from 'cn';
import { cva, type VariantProps } from 'class-variance-authority';
import Link from 'next/link';

import { CodeXml } from 'lucide-react';

const logoVariants = cva('flex items-center gap-x-2', {
  variants: {
    variant: {
      default: '[&_p]:hidden',
      'with-text': '[&_p]:inline',
      'text-only': '[&_div]:hidden',
    },
    size: {
      default: '[&_div]:size-8 [&_div>svg]:size-5 [&_p]:text-xl',
      lg: '[&_div]:size-9 [&_div>svg]:size-6 [&_p]:text-2xl',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
});

export function PublicLogo({
  variant = 'default',
  size = 'default',
  href = '/',
  className,
}: VariantProps<typeof logoVariants> & {
  href?: string;
  className?: string;
}) {
  return (
    <Link
      data-slot='a'
      href={href}
      className={cn(logoVariants({ variant, size, className }))}
    >
      <div className='flex items-center justify-center bg-primary rounded-lg'>
        <CodeXml className='text-white' />
      </div>

      <p className='font-bold text-primary group-data-[collapsible=icon]:hidden'>
        Mahir<span className='text-foreground'>JS</span>
      </p>
    </Link>
  );
}
