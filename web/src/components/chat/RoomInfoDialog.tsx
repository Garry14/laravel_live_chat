'use client';

import { Badge } from '@/components/ui/badge';
import { Dialog } from '@/components/ui/Dialog';
import { roleLabel, roomName, roomSubtitle } from '@/features/rooms/display';
import { avatarColor } from '@/lib/avatar';
import { formatDayLabel, initials } from '@/lib/format';
import type { ApiRoom } from '@/types/api';
import { ChatAvatar } from './ChatAvatar';

type Props = { room: ApiRoom; meId: string; open: boolean; onOpenChange: (open: boolean) => void };

export function RoomInfoDialog({ room, meId, open, onOpenChange }: Props) {
  const name = roomName(room, meId);
  const participants = room.participants ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title="Info room" description={roomSubtitle(room, meId)}>
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-3">
          <ChatAvatar size="lg" initials={initials(name)} color={avatarColor(room.id)} />
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="flex items-center gap-1.5">
              <span className="truncate text-[15px] font-semibold">{name}</span>
              {room.type === 'support' && <Badge variant="support">Support</Badge>}
            </span>
            {room.created_at && <span className="text-xs text-subtle-foreground">Dibuat {formatDayLabel(room.created_at).toLowerCase()}</span>}
          </div>
        </div>

        {room.description && <p className="leading-[1.45] whitespace-pre-wrap text-foreground-2">{room.description}</p>}

        <section className="flex flex-col gap-2">
          <h3 className="text-xs font-semibold tracking-wide text-subtle-foreground uppercase">Peserta ({participants.length})</h3>
          <ul className="flex flex-col gap-1">
            {participants.map((p, i) => (
              <li key={p.user?.id ?? i} className="flex items-center gap-3 rounded-lg px-1 py-1.5">
                <ChatAvatar size="sm" initials={initials(p.user?.name)} color={p.user ? avatarColor(p.user.id) : 'ink'} src={p.user?.avatar ?? undefined} />
                <span className="min-w-0 flex-1 truncate">
                  {p.user?.name ?? 'Pengguna'}
                  {p.user?.id === meId && <span className="text-subtle-foreground"> (Anda)</span>}
                </span>
                {p.role && p.role !== 'member' && <Badge variant="outline">{roleLabel(p.role)}</Badge>}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Dialog>
  );
}
