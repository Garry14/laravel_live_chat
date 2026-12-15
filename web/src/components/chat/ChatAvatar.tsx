import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import { avatarBg, type AvatarColor } from '@/lib/avatar';
import { cn } from '@/lib/utils';

type ChatAvatarProps = {
  initials: string;
  color: AvatarColor;
  /** lg 42px (room) · default 38px (header thread) · sm 32px (avatar saya) */
  size?: 'default' | 'sm' | 'lg';
  src?: string;
  online?: boolean;
  title?: string;
  className?: string;
};

/** Avatar inisial berwarna + indikator online, dibangun dari Avatar shadcn. */
export function ChatAvatar({ initials, color, size = 'default', src, online, title, className }: ChatAvatarProps) {
  return (
    <Avatar size={size} title={title} className={className}>
      {src && <AvatarImage src={src} alt="" />}
      <AvatarFallback className={cn('text-white', avatarBg[color])}>{initials}</AvatarFallback>
      {online && <AvatarBadge aria-label="online" className="bg-ok" />}
    </Avatar>
  );
}
