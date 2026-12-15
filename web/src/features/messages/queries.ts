'use client';

import { useInfiniteQuery, useMutation, useQueryClient, type InfiniteData, type QueryClient } from '@tanstack/react-query';
import * as api from '@/lib/api/endpoints';
import { uuid } from '@/lib/format';
import type { ApiMessage, ApiUser, CursorPaginated } from '@/types/api';
import { applyMessageToRoom } from '@/features/rooms/queries';

/** Pesan + status lokal (optimistic) yang belum/gagal tersimpan di server. */
export type ChatMessage = ApiMessage & {
  _local?: { status: 'sending' | 'failed'; input: api.SendMessageInput; error?: string };
};

type Page = CursorPaginated<ChatMessage>;
type Pages = InfiniteData<Page, string | null>;

export const messagesKey = (roomId: string) => ['messages', roomId] as const;

/** Riwayat pesan, halaman pertama = terbaru (cursor pagination). */
export function useMessages(roomId: string | null) {
  return useInfiniteQuery({
    queryKey: messagesKey(roomId ?? '-'),
    queryFn: ({ pageParam }) => api.listMessages(roomId!, pageParam) as Promise<Page>,
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.meta.next_cursor,
    enabled: !!roomId,
    staleTime: 10_000,
  });
}

function sameMessage(a: ChatMessage, b: ChatMessage) {
  return a.id === b.id || (!!a.client_message_id && a.client_message_id === b.client_message_id);
}

/** Masukkan/ganti pesan di cache secara idempotent (dedup berdasarkan id / client_message_id). */
export function upsertMessage(qc: QueryClient, roomId: string, message: ChatMessage, opts: { createIfMissing?: boolean } = {}) {
  const key = messagesKey(roomId);
  const current = qc.getQueryData<Pages>(key);
  if (!current) {
    if (!opts.createIfMissing) return;
    qc.setQueryData<Pages>(key, {
      pageParams: [null],
      pages: [{ data: [message], links: { first: null, last: null, prev: null, next: null }, meta: { path: '', per_page: 30, next_cursor: null, prev_cursor: null } }],
    });
    return;
  }

  let replaced = false;
  const pages = current.pages.map((p) => ({
    ...p,
    data: p.data.map((m) => {
      if (!replaced && sameMessage(m, message)) {
        replaced = true;
        return message;
      }
      return m;
    }),
  }));

  if (!replaced && pages.length > 0) {
    pages[0] = { ...pages[0], data: [message, ...pages[0].data] };
  }
  qc.setQueryData<Pages>(key, { ...current, pages });
}

/** Semua pesan urut lama → baru. */
export function flattenMessages(data: InfiniteData<Page, unknown> | undefined): ChatMessage[] {
  if (!data) return [];
  const out: ChatMessage[] = [];
  const seen = new Set<string>();
  for (let i = data.pages.length - 1; i >= 0; i--) {
    const page = data.pages[i].data;
    for (let j = page.length - 1; j >= 0; j--) {
      const m = page[j];
      const k = m.client_message_id ?? m.id;
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(m);
    }
  }
  return out;
}

export function useSendMessage(me: ApiUser | undefined) {
  const qc = useQueryClient();

  return useMutation({
    meta: { silent: true },
    mutationFn: (input: api.SendMessageInput) => api.sendMessage(input),

    onMutate: (input) => {
      const optimistic: ChatMessage = {
        id: `local-${input.client_message_id}`,
        room_id: input.room_id,
        client_message_id: input.client_message_id,
        type: input.attachments?.length ? 'file' : 'text',
        body: input.body ?? null,
        sender: me ? { id: me.id, name: me.name, avatar: me.avatar } : undefined,
        reply_to: null,
        attachments: (input.attachments ?? []).map((f, i) => ({
          id: `local-${i}`,
          original_name: f.name,
          mime_type: f.type,
          size: f.size,
          url: '',
        })),
        edited_at: null,
        created_at: new Date().toISOString(),
        _local: { status: 'sending', input },
      };
      upsertMessage(qc, input.room_id, optimistic, { createIfMissing: true });
    },

    onSuccess: (message, input) => {
      upsertMessage(qc, input.room_id, message);
      applyMessageToRoom(qc, input.room_id, message, { incrementUnread: false });
    },

    onError: (error, input) => {
      const key = messagesKey(input.room_id);
      const current = qc.getQueryData<Pages>(key);
      const failed = current?.pages.flatMap((p) => p.data).find((m) => m.client_message_id === input.client_message_id);
      if (failed) {
        upsertMessage(qc, input.room_id, {
          ...failed,
          _local: { status: 'failed', input, error: error instanceof Error ? error.message : 'Gagal mengirim.' },
        });
      }
    },
  });
}

export function newClientMessageId() {
  return uuid();
}
