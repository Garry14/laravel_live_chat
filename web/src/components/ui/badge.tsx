import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

/* shadcn/ui (Base UI) Badge + varian desain Live Chat:
   - support : label "Support" di samping nama room
   - count   : jumlah pesan belum dibaca
   - date    : pemisah tanggal di percakapan */
const badgeVariants = cva(
  'group/badge inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden whitespace-nowrap [&>svg]:pointer-events-none [&>svg]:size-3',
  {
    variants: {
      variant: {
        default: 'h-5 rounded-full bg-primary px-2 text-xs font-medium text-primary-foreground',
        outline: 'h-5 rounded-full border border-border px-2 text-xs font-medium text-foreground',
        support: 'rounded px-1.5 py-px text-[11px] font-semibold bg-support-soft text-support-ink',
        count: 'h-5 min-w-5 rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground',
        date: 'rounded-full bg-border px-2.5 py-[3px] text-xs text-muted-foreground',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

function Badge({
  className,
  variant = 'default',
  render,
  ...props
}: useRender.ComponentProps<'span'> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: 'span',
    props: mergeProps<'span'>({ className: cn(badgeVariants({ variant }), className) }, props),
    render,
    state: { slot: 'badge', variant },
  });
}

export { Badge, badgeVariants };
