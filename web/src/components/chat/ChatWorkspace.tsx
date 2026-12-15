'use client';

/* Workspace chat: sidebar daftar room + thread percakapan aktif.
   Data: GET /api/v1/rooms dan GET /api/v1/rooms/{room}/messages (TanStack Query),
   diperbarui realtime lewat Reverb (features/realtime). */

import { useEffect, useMemo, useState } from 'react';
import { MessagesSquare, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/Icon';
import { Input } from '@/components/ui/input';
import { useMe } from '@/features/auth/hooks';
import { useRealtimeSync, useTypingPruner } from '@/features/realtime/hooks';
import { roomMatches, toRoomSummary } from '@/features/rooms/display';
import { useRooms } from '@/features/rooms/queries';
import { cn } from '@/lib/utils';
import { useChatStore, type RoomFilter } from '@/stores/chat';
import type { RoomType } from '@/types/api';
import { FilterTabs, type FilterOption } from './FilterTabs';
import { NewRoomDialog } from './NewRoomDialog';
import { RoomItem } from './RoomItem';
import { Thread } from './Thread';

const FILTERS: FilterOption<RoomFilter>[] = [
  { value: 'all', label: 'Semua' },
  { value: 'direct', label: 'Personal' },
  { value: 'group', label: 'Grup' },
  { value: 'support', label: 'Support' },
];

type ChatWorkspaceProps = {
  /** "support" = hanya room support (halaman /support). */
  mode?: 'all' | 'support';
};

function useIsDesktop() {
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return desktop;
}

function RoomListSkeleton() {
  return (
    <ul className="flex flex-col gap-1 px-2" aria-label="Memuat percakapan">
      {Array.from({ length: 6 }).map((_, i) => (
        <li key={i} className="flex items-center gap-3 p-2.5">
          <span className="size-[42px] shrink-0 animate-pulse rounded-full bg-muted" />
          <span className="flex flex-1 flex-col gap-2">
            <span className="h-3 w-2/3 animate-pulse rounded bg-muted" />
            <span className="h-3 w-5/6 animate-pulse rounded bg-muted" />
          </span>
        </li>
      ))}
    </ul>
  );
}

export function ChatWorkspace({ mode = 'all' }: ChatWorkspaceProps) {
  const { data: me } = useMe();
  const { data: rooms, isPending, isError, error, refetch } = useRooms();

  const activeRoomId = useChatStore((s) => s.activeRoomId);
  const setActiveRoom = useChatStore((s) => s.setActiveRoom);
  const storeFilter = useChatStore((s) => s.filter);
  const setFilter = useChatStore((s) => s.setFilter);
  const search = useChatStore((s) => s.search);
  const setSearch = useChatStore((s) => s.setSearch);

  const [newOpen, setNewOpen] = useState(false);
  const isDesktop = useIsDesktop();

  const filter: RoomFilter = mode === 'support' ? 'support' : storeFilter;
  const meId = me?.id;

  // Realtime untuk semua room milik user (agar daftar & unread ikut ter-update).
  const allRoomIds = useMemo(() => (rooms ?? []).map((r) => r.id), [rooms]);
  useRealtimeSync(meId, allRoomIds);
  useTypingPruner();

  const visible = useMemo(() => {
    const q = search.trim();
    return (rooms ?? [])
      .filter((r) => filter === 'all' || r.type === filter)
      .map((r) => ({ room: r, summary: toRoomSummary(r, meId) }))
      .filter(({ room, summary }) => roomMatches(room, summary, q));
  }, [rooms, filter, search, meId]);

  const scoped = useMemo(
    () => (rooms ?? []).filter((r) => filter === 'all' || r.type === filter),
    [rooms, filter],
  );
  const active = scoped.find((r) => r.id === activeRoomId) ?? null;

  // Di desktop, buka room pertama kalau belum ada yang dipilih (seperti desain).
  useEffect(() => {
    if (!isDesktop || !rooms) return;
    if (!active && scoped.length > 0) setActiveRoom(scoped[0].id);
  }, [isDesktop, rooms, active, scoped, setActiveRoom]);

  const types: RoomType[] = mode === 'support' ? ['support'] : ['direct', 'group', 'support'];

  return (
    <div className="flex min-h-0 flex-1 overflow-hidden">
      {/* ---------- Sidebar ---------- */}
      <aside
        className={cn(
          'h-full min-h-0 w-full min-w-0 flex-col border-r border-border bg-background md:flex md:w-[340px] md:shrink-0 lg:w-[360px]',
          active ? 'hidden' : 'flex',
        )}
      >
        <div className="flex items-center justify-between px-4 pt-[18px] pb-3">
          <h1 className="font-display text-xl font-semibold">{mode === 'support' ? 'Support' : 'Percakapan'}</h1>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={mode === 'support' ? 'Buat tiket support' : 'Buat room baru'}
            onClick={() => setNewOpen(true)}
            disabled={!meId}
          >
            <Icon icon={Plus} />
          </Button>
        </div>

        <div className="px-4 pb-2.5">
          <label htmlFor="room-search" className="sr-only">
            Cari percakapan
          </label>
          <Input
            id="room-search"
            variant="search"
            placeholder="Cari nama atau pesan"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {mode !== 'support' && <FilterTabs options={FILTERS} value={filter} onChange={setFilter} className="px-4 pb-3" />}

        <div className="min-h-0 flex-1 overflow-auto pb-3">
          {isPending && <RoomListSkeleton />}

          {isError && (
            <div className="flex flex-col items-center gap-2 p-6 text-center text-muted-foreground">
              <p>{error.message}</p>
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                Coba lagi
              </Button>
            </div>
          )}

          {!isPending && !isError && (
            <ul className="px-2">
              {visible.length === 0 && (
                <li className="p-4 text-subtle-foreground">
                  {search ? 'Tidak ada percakapan.' : mode === 'support' ? 'Belum ada tiket support.' : 'Belum ada percakapan.'}
                </li>
              )}
              {visible.map(({ room, summary }) => (
                <li key={room.id}>
                  <RoomItem room={summary} active={room.id === active?.id} onSelect={setActiveRoom} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>

      {/* ---------- Thread ---------- */}
      <main className={cn('h-full min-h-0 min-w-0 flex-1 flex-col', active ? 'flex' : 'hidden md:flex')}>
        {active && me ? (
          <Thread key={active.id} room={active} me={me} onBack={() => setActiveRoom(null)} />
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center text-muted-foreground">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-accent text-primary">
              <Icon icon={MessagesSquare} size="lg" />
            </span>
            <p className="font-display text-lg font-semibold text-foreground">
              {mode === 'support' ? 'Butuh bantuan?' : 'Pilih percakapan'}
            </p>
            <p className="max-w-xs">
              {mode === 'support'
                ? 'Buat tiket support dan agen kami akan membalas di sini.'
                : 'Pilih room di sebelah kiri, atau buat room baru.'}
            </p>
            <Button variant="outline" onClick={() => setNewOpen(true)} disabled={!meId}>
              <Icon icon={Plus} size="sm" /> {mode === 'support' ? 'Buat tiket' : 'Room baru'}
            </Button>
          </div>
        )}
      </main>

      {meId && (
        <NewRoomDialog
          open={newOpen}
          onOpenChange={setNewOpen}
          meId={meId}
          types={types}
          onCreated={(room) => {
            if (mode !== 'support' && filter !== 'all' && filter !== room.type) setFilter('all');
            setActiveRoom(room.id);
          }}
        />
      )}
    </div>
  );
}
