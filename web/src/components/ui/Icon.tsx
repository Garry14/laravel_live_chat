import type { LucideIcon, LucideProps } from 'lucide-react';
import { cn } from '@/lib/utils';

const sizes = {
  sm: 'size-4', // 16px
  md: 'size-[18px]', // 18px (default)
  lg: 'size-5', // 20px
} as const;

export type IconSize = keyof typeof sizes;

type IconProps = Omit<LucideProps, 'size'> & {
  icon: LucideIcon;
  size?: IconSize;
};

/** Pembungkus ikon lucide-react dengan 3 ukuran desain. Warna mengikuti currentColor. */
export function Icon({ icon: Glyph, size = 'md', className, ...props }: IconProps) {
  return <Glyph aria-hidden="true" strokeWidth={2} className={cn('shrink-0', sizes[size], className)} {...props} />;
}
