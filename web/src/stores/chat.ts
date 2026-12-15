'use client';

/* State UI lintas komponen chat. Data dari server (room, pesan) tetap di TanStack Query. */

import { create } from 'zustand';
import type { RoomType } from '@/types/api';

export type ReplyTarget = { id: string; body: string; senderName: string };
export type TypingEntry = { userId: string; name: string; until: number };
export type RoomFilter = 'all' | RoomType;

type ChatState = {
  activeRoomId: string | null;
  filter: RoomFilter;
  search: string;
  /** Draft pesan per room. */
  drafts: Record<string, string>;
  /** Pesan yang sedang dibalas per room. */
  replyTo: Record<string, ReplyTarget | undefined>;
  /** Siapa yang sedang mengetik per room. */
  typing: Record<string, TypingEntry[]>;

  setActiveRoom: (id: string | null) => void;
  setFilter: (f: RoomFilter) => void;
  setSearch: (q: string) => void;
  setDraft: (roomId: string, text: string) => void;
  setReplyTo: (roomId: string, target?: ReplyTarget) => void;
  setTyping: (roomId: string, entry: TypingEntry) => void;
  clearTyping: (roomId: string, userId: string) => void;
  pruneTyping: (now: number) => void;
  reset: () => void;
};

const initial = {
  activeRoomId: null,
  filter: 'all' as RoomFilter,
  search: '',
  drafts: {},
  replyTo: {},
  typing: {},
};

export const useChatStore = create<ChatState>()((set) => ({
  ...initial,

  setActiveRoom: (id) => set({ activeRoomId: id }),
  setFilter: (filter) => set({ filter }),
  setSearch: (search) => set({ search }),
  setDraft: (roomId, text) => set((s) => ({ drafts: { ...s.drafts, [roomId]: text } })),
  setReplyTo: (roomId, target) => set((s) => ({ replyTo: { ...s.replyTo, [roomId]: target } })),

  setTyping: (roomId, entry) =>
    set((s) => {
      const others = (s.typing[roomId] ?? []).filter((t) => t.userId !== entry.userId);
      return { typing: { ...s.typing, [roomId]: [...others, entry] } };
    }),
  clearTyping: (roomId, userId) =>
    set((s) => {
      const list = s.typing[roomId];
      if (!list?.some((t) => t.userId === userId)) return s;
      return { typing: { ...s.typing, [roomId]: list.filter((t) => t.userId !== userId) } };
    }),
  pruneTyping: (now) =>
    set((s) => {
      let changed = false;
      const next: Record<string, TypingEntry[]> = {};
      for (const [roomId, list] of Object.entries(s.typing)) {
        const kept = list.filter((t) => t.until > now);
        if (kept.length !== list.length) changed = true;
        if (kept.length) next[roomId] = kept;
      }
      return changed ? { typing: next } : s;
    }),

  reset: () => set(initial),
}));
