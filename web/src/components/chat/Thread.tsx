'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Info, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/Icon';
import { Input } from '@/components/ui/input';
import { flattenMessages, useMessages } from '@/features/messages/queries';
import { roomName, roomSubtitle } from '@/features/rooms/display';
import { useMarkRead } from '@/features/rooms/queries';
import { avatarColor } from '@/lib/avatar';
import { initials } from '@/lib/format';
import { useChatStore } from '@/stores/chat';
import type { ApiRoom, ApiUser } from '@/types/api';
import { ChatAvatar } from './ChatAvatar';
import { Composer } from './Composer';
import { MessageList } from './MessageList';
import { RoomInfoDialog } from './RoomInfoDialog';

type ThreadProps = { room: ApiRoom; me: ApiUser; onBack?: () => void };

function TypingIndicator({ roomId }: { roomId: string }) {
  const typing = useChatStore((s) => s.typing[roomId]);
  if (!typing?.length) return null;
  const names = typing.map((t) => t.name.split(' ')[0]);
  const text = names.length === 1 ? `${names[0]} sedang mengetik…` : `${names.slice(0, 2).join(' dan ')} sedang mengetik…`;
  return <div className="px-6 pb-1.5 text-xs text-muted-foreground italic">{text}</div>;
}

/** Tandai room sudah dibaca saat pesan terbaru dari orang lain terlihat. */
function useAutoMarkRead(room: ApiRoom, meId: string) {
  const { data } = useMessages(room.id);
  const markRead = useMarkRead();
  const lastMarked = useRef<string | null>(null);

  const latest = useMemo(() => {
    const all = flattenMessages(data);
    for (let i = all.length - 1; i >= 0; i--) if (!all[i]._local) return all[i];
    return undefined;
  }, [data]);

  const unread = room.unread_count ?? 0;

  useEffect(() => {
    const run = () => {
      if (!latest || document.visibilityState !== 'visible') return;
      if (lastMarked.current === latest.id) return;
      if (latest.sender?.id === meId && unread === 0) return; // pesan sendiri sudah otomatis terbaca di server
      lastMarked.current = latest.id;
      markRead.mutate({ roomId: room.id, messageId: latest.id });
    };
    run();
    document.addEventListener('visibilitychange', run);
    return () => document.removeEventListener('visibilitychange', run);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- markRead stabil
  }, [latest?.id, room.id, meId, unread]);
}

export function Thread({ room, me, onBack }: ThreadProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [infoOpen, setInfoOpen] = useState(false);

  useAutoMarkRead(room, me.id);

  const name = roomName(room, me.id);

  return (
    <>
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-border bg-background px-5">
        {onBack && (
          <Button variant="ghost" size="icon" className="-ml-2 md:hidden" aria-label="Kembali ke daftar percakapan" onClick={onBack}>
            <Icon icon={ArrowLeft} />
          </Button>
        )}
        <ChatAvatar initials={initials(name)} color={avatarColor(room.id)} />
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="truncate text-[15px] font-semibold">{name}</h2>
          <span className="truncate text-xs text-muted-foreground">{roomSubtitle(room, me.id)}</span>
        </div>
        <div className="ml-auto flex gap-1.5">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Cari di percakapan"
            aria-pressed={searchOpen}
            className={searchOpen ? 'bg-muted' : undefined}
            onClick={() => {
              setSearchOpen((v) => !v);
              setQuery('');
            }}
          >
            <Icon icon={Search} />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Info room" onClick={() => setInfoOpen(true)}>
            <Icon icon={Info} />
          </Button>
        </div>
      </div>

      {searchOpen && (
        <div className="flex shrink-0 items-center gap-2 border-b border-border bg-background px-5 py-2.5">
          <label htmlFor="thread-search" className="sr-only">
            Cari di percakapan
          </label>
          <Input
            id="thread-search"
            variant="search"
            autoFocus
            placeholder="Cari pesan atau nama file"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && setSearchOpen(false)}
            wrapperClassName="flex-1"
          />
          <Button variant="ghost" size="icon" aria-label="Tutup pencarian" onClick={() => setSearchOpen(false)}>
            <Icon icon={X} />
          </Button>
        </div>
      )}

      <MessageList room={room} me={me} query={searchOpen ? query : ''} />
      <TypingIndicator roomId={room.id} />
      <Composer room={room} me={me} />

      <RoomInfoDialog room={room} meId={me.id} open={infoOpen} onOpenChange={setInfoOpen} />
    </>
  );
}
