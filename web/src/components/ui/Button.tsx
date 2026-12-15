import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

/* shadcn/ui (Base UI) Button, disesuaikan dengan desain Live Chat:
   - primary  : "Masuk" (lg), "Kirim" (default)
   - outline  : "Buat room baru" (icon-sm)
   - ghost    : lampiran, cari, info (icon) */
const buttonVariants = cva(
  [
    'group/button inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap font-semibold transition-colors outline-none select-none',
    'border border-transparent bg-clip-padding',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
    'disabled:pointer-events-none disabled:opacity-50',
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[18px]",
  ],
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary-hover',
        outline: 'border-border bg-background text-foreground hover:bg-muted',
        ghost: 'bg-transparent text-foreground-2 hover:bg-muted',
        destructive: 'bg-destructive-soft text-destructive hover:bg-destructive/15',
        link: 'text-primary underline-offset-4 hover:text-primary-hover hover:underline',
      },
      size: {
        sm: 'h-9 rounded-lg px-3 text-sm',
        default: 'h-10 rounded-lg px-4 text-sm',
        lg: 'h-[46px] rounded-[10px] px-5 text-[15px]',
        'icon-sm': 'size-9 rounded-lg',
        icon: 'size-10 rounded-lg',
        'icon-lg': 'size-[46px] rounded-[10px]',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

function Button({
  className,
  variant = 'default',
  size = 'default',
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
