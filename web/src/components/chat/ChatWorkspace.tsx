'use client';

/* Contoh perakitan semua komponen chat dengan data contoh.
   Nanti ganti ROOMS dengan GET /api/v1/rooms dan pesan dengan
   GET /api/v1/rooms/{room}/messages (TanStack Query). */

import { useState } from 'react';
import { ArrowRight, Info, Paperclip, Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Input } from '@/components/ui/Input';
import type { RoomSummary, RoomType } from '@/types/chat';
import { avatarColor } from '@/lib/avatar';
import { ChatAvatar } from './ChatAvatar';
import { DateSeparator } from './DateSeparator';
import { FilterTabs, type FilterOption } from './FilterTabs';
import { MessageBubble } from './MessageBubble';
import { RoomItem } from './RoomItem';

type Filter = 'all' | RoomType;

const FILTERS: FilterOption<Filter>[] = [
  { value: 'all', label: 'Semua' },
  { value: 'direct', label: 'Personal' },
  { value: 'group', label: 'Grup' },
  { value: 'support', label: 'Support' },
];

const ROOMS: RoomSummary[] = [
  { id: 'r1', type: 'direct', name: 'Sari Wulandari', initials: 'SW', online: true, time: '10:42', unread: 0, last: 'Sudah kuterima, makasih.' },
  { id: 'r2', type: 'group', name: 'Tim Produk', initials: 'TP', time: '10:15', unread: 3, last: 'Dimas: Rilis v1.2 jadi hari Jumat?' },
  { id: 'r3', type: 'support', name: 'Masalah pembayaran', initials: 'MP', time: '09:58', unread: 1, last: 'Agen: Kami sedang cek transaksinya.' },
];

export function ChatWorkspace() {
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const [activeId, setActiveId] = useState('r1');

  const q = search.toLowerCase();
  const rooms = ROOMS.filter(
    (r) => (filter === 'all' || r.type === filter) && (!q || r.name.toLowerCase().includes(q) || r.last.toLowerCase().includes(q)),
  );
  const active = ROOMS.find((r) => r.id === activeId) ?? ROOMS[0];

  return (
    <div className="flex min-h-0 flex-1 flex-wrap overflow-auto">
      {/* ---------- Sidebar ---------- */}
      <aside className="flex h-full min-h-0 max-w-[360px] min-w-0 flex-[1_1_340px] flex-col border-r border-border bg-background">
        <div className="flex items-center justify-between px-4 pt-[18px] pb-3">
          <h1 className="font-display text-xl font-semibold">Percakapan</h1>
          <Button variant="outline" size="icon-sm" aria-label="Buat room baru">
            <Icon icon={Plus} />
          </Button>
        </div>

        <div className="px-4 pb-2.5">
          <label htmlFor="room-search" className="sr-only">Cari percakapan</label>
          <Input
            id="room-search"
            variant="search"
            placeholder="Cari nama atau pesan"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <FilterTabs options={FILTERS} value={filter} onChange={setFilter} className="px-4 pb-3" />

        <ul className="min-h-0 flex-1 overflow-auto px-2 pb-3">
          {rooms.length === 0 && <li className="p-4 text-subtle-foreground">Tidak ada percakapan.</li>}
          {rooms.map((room) => (
            <li key={room.id}>
              <RoomItem room={room} active={room.id === activeId} onSelect={setActiveId} />
            </li>
          ))}
        </ul>
      </aside>

      {/* ---------- Thread ---------- */}
      <main className="flex h-full min-h-0 min-w-0 flex-[999_1_560px] flex-col">
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-border bg-background px-5">
          <ChatAvatar initials={active.initials} color={avatarColor(active.id)} />
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-[15px] font-semibold">{active.name}</h2>
            <span className="text-xs text-muted-foreground">{active.online ? 'Online' : 'Offline'}</span>
          </div>
          <div className="ml-auto flex gap-1.5">
            <Button variant="ghost" size="icon" aria-label="Cari di percakapan"><Icon icon={Search} /></Button>
            <Button variant="ghost" size="icon" aria-label="Info room"><Icon icon={Info} /></Button>
          </div>
        </div>

        <div aria-live="polite" className="flex min-h-0 flex-1 flex-col-reverse overflow-auto px-6 py-5">
          <div className="flex flex-col gap-2.5">
            <DateSeparator label="Hari ini" />
            <MessageBubble time="10:30">Pagi! Desain halaman checkout sudah final?</MessageBubble>
            <MessageBubble mine time="10:32" status="Dibaca">Hampir. Tinggal bagian ringkasan pesanan.</MessageBubble>
            <MessageBubble time="10:35" replyTo="Hampir. Tinggal bagian ringkasan pesanan.">
              Sip. Aku butuh untuk review jam 2.
            </MessageBubble>
            <MessageBubble mine time="10:40" status="Dibaca" file={{ name: 'checkout-v3.pdf', sizeLabel: 'PDF · 2,4 MB' }} />
            <MessageBubble author="Dimas" authorColor={3} time="10:44">Contoh nama pengirim di grup.</MessageBubble>
          </div>
        </div>

        <form className="shrink-0 border-t border-border bg-background px-5 pt-3 pb-4" onSubmit={(e) => e.preventDefault()}>
          <div className="flex items-center gap-2 rounded-xl border border-input bg-background py-1.5 pr-1.5 pl-2 focus-within:border-ring">
            <Button variant="ghost" size="icon" aria-label="Lampirkan file"><Icon icon={Paperclip} size="lg" /></Button>
            <label htmlFor="message-input" className="sr-only">Tulis pesan</label>
            <Input id="message-input" variant="bare" autoComplete="off" placeholder="Tulis pesan…" />
            <Button type="submit">
              Kirim <Icon icon={ArrowRight} size="sm" />
            </Button>
          </div>
          <p className="mt-1.5 text-xs text-subtle-foreground">Enter untuk kirim · Lampiran maks. 5 file, 10 MB per file</p>
        </form>
      </main>
    </div>
  );
}
