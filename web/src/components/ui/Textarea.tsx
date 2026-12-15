'use client';

import type { RefAttributes } from 'react';
import TextareaAutosize, { type TextareaAutosizeProps } from 'react-textarea-autosize';
import { cn } from '@/lib/utils';

/* Textarea yang tingginya mengikuti isi (react-textarea-autosize).
   - default : kotak dengan border, untuk form
   - bare    : tanpa border, untuk composer (border ada di wadah) */
type TextareaProps = TextareaAutosizeProps & RefAttributes<HTMLTextAreaElement> & { variant?: 'default' | 'bare' };

export function Textarea({ variant = 'default', className, ...props }: TextareaProps) {
  return (
    <TextareaAutosize
      data-slot="textarea"
      className={cn(
        'w-full min-w-0 resize-none text-foreground outline-none placeholder:text-subtle-foreground disabled:cursor-not-allowed disabled:opacity-50',
        variant === 'default' &&
          'rounded-lg border border-input bg-background px-3 py-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-destructive',
        variant === 'bare' && 'min-h-10 flex-1 border-0 bg-transparent py-[9px] leading-[22px]',
        className,
      )}
      {...props}
    />
  );
}
