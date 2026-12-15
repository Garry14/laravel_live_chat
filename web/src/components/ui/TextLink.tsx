import Link from 'next/link';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

type TextLinkProps = ComponentProps<typeof Link> & {
  /** "strong" = tebal, mis. link "Daftar". */
  weight?: 'normal' | 'strong';
};

export function TextLink({ weight = 'normal', className, ...props }: TextLinkProps) {
  return (
    <Link
      className={cn(
        'text-primary hover:text-primary-hover',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        weight === 'strong' && 'font-semibold',
        className,
      )}
      {...props}
    />
  );
}
