import { Badge } from '@/components/ui/badge';
import { avatarColor } from '@/lib/avatar';
import { cn } from '@/lib/utils';
import type { RoomSummary } from '@/types/chat';
import { ChatAvatar } from './ChatAvatar';
import { UnreadBadge } from './UnreadBadge';

type RoomItemProps = {
  room: RoomSummary;
  active?: boolean;
  onSelect?: (id: string) => void;
};

export function RoomItem({ room, active = false, onSelect }: RoomItemProps) {
  return (
    <button
      type="button"
      aria-current={active || undefined}
      onClick={() => onSelect?.(room.id)}
      className={cn(
        'mb-0.5 flex w-full items-center gap-3 rounded-[10px] p-2.5 text-left transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        active ? 'bg-accent' : 'hover:bg-muted',
      )}
    >
      <ChatAvatar size="lg" initials={room.initials} color={avatarColor(room.id)} online={room.online} />

      <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
        <span className="flex items-center gap-1.5">
          <span className="truncate font-semibold">{room.name}</span>
          {room.type === 'support' && <Badge variant="support">Support</Badge>}
          <span className="ml-auto shrink-0 text-xs text-subtle-foreground">{room.time}</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="min-w-0 flex-1 truncate text-[13px] text-muted-foreground">{room.last}</span>
          <UnreadBadge count={room.unread} />
        </span>
      </span>
    </button>
  );
}
