import { MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Icon } from './Icon';

const variants = {
  /** Di atas latar putih (topbar chat) */
  default: { mark: 'size-[30px] bg-primary text-primary-foreground', name: 'text-[17px] text-foreground', icon: 'md' },
  /** Di atas latar brand (panel kiri login) */
  inverse: { mark: 'size-[34px] bg-background text-primary', name: 'text-[19px] text-primary-foreground', icon: 'lg' },
} as const;

type BrandProps = {
  variant?: keyof typeof variants;
  className?: string;
};

export function Brand({ variant = 'default', className }: BrandProps) {
  const v = variants[variant];
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <span className={cn('flex items-center justify-center rounded-lg', v.mark)}>
        <Icon icon={MessageCircle} size={v.icon} />
      </span>
      <span className={cn('font-display font-semibold', v.name)}>Live Chat</span>
    </div>
  );
}
