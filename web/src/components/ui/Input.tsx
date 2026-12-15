import * as React from 'react';
import { Input as InputPrimitive } from '@base-ui/react/input';
import { cva, type VariantProps } from 'class-variance-authority';
import { Search } from 'lucide-react';
import { cn } from '@/lib/utils';

/* shadcn/ui (Base UI) Input + varian desain Live Chat:
   - default : form login/daftar (border merah otomatis saat aria-invalid)
   - search  : kotak cari dengan ikon di kiri
   - bare    : tanpa border, untuk composer (border ada di wadah) */
const inputVariants = cva(
  [
    'w-full min-w-0 text-foreground outline-none placeholder:text-subtle-foreground',
    'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
  ],
  {
    variants: {
      variant: {
        default: [
          'h-11 rounded-lg border border-input bg-background px-3 transition-colors',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          'aria-invalid:border-destructive',
        ],
        search: [
          'h-10 rounded-lg border border-border bg-field pr-3 pl-9',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          '[&::-webkit-search-cancel-button]:cursor-pointer',
        ],
        bare: 'h-10 flex-1 border-0 bg-transparent',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

type InputProps = React.ComponentProps<'input'> &
  VariantProps<typeof inputVariants> & {
    /** Kelas pembungkus (hanya untuk variant "search"). */
    wrapperClassName?: string;
  };

function Input({ className, variant, wrapperClassName, type, ...props }: InputProps) {
  const input = (
    <InputPrimitive
      type={variant === 'search' ? 'search' : type}
      data-slot="input"
      className={cn(inputVariants({ variant }), className)}
      {...props}
    />
  );

  if (variant !== 'search') return input;

  return (
    <div className={cn('relative', wrapperClassName)}>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle-foreground"
      />
      {input}
    </div>
  );
}

export { Input, inputVariants };
