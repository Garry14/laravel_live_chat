'use client';

/* Sinkronisasi realtime: event Reverb → cache TanStack Query.
   REST API tetap sumber kebenaran; setelah reconnect data diambil ulang. */

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { ConnectionStatus } from 'laravel-echo';
import { getConnectionStatus, getEcho, peekEcho, subscribeConnectionStatus } from '@/lib/realtime/echo';
import { useChatStore } from '@/stores/chat';
import { upsertMessage } from '@/features/messages/queries';
import { applyMessageToRoom, roomsKey, updateRoom } from '@/features/rooms/queries';
import type { ConversationReadEvent, MessageSentEvent, RoomCreatedEvent, TypingWhisper } from '@/types/api';

const TYPING_MS = 3500;

export function useConnectionStatus(): ConnectionStatus {
  return useSyncExternalStore(subscribeConnectionStatus, getConnectionStatus, () => 'connecting');
}

/** Dedup event berdasarkan event_id (consumer idempotent). */
function createDeduper(limit = 500) {
  const seen = new Set<string>();
  return (id: string | undefined) => {
    if (!id) return false;
    if (seen.has(id)) return true;
    seen.add(id);
    if (seen.size > limit) seen.delete(seen.values().next().value as string);
    return false;
  };
}

/**
 * Buka koneksi Echo, langganan channel pribadi user dan channel setiap room,
 * lalu terapkan event ke cache.
 */
export function useRealtimeSync(meId: string | undefined, roomIds: string[]) {
  const qc = useQueryClient();
  const status = useConnectionStatus();
  const dedupe = useRef(createDeduper());
  const subscribed = useRef(new Set<string>());
  const wasConnected = useRef(false);

  // Koneksi + channel pribadi user (room baru).
  useEffect(() => {
    if (!meId) return;
    const echo = getEcho();
    if (!echo) return;
    const name = `users.${meId}`;
    echo.private(name).listen('.room.created', (e: RoomCreatedEvent) => {
      if (dedupe.current(e.event_id)) return;
      qc.invalidateQueries({ queryKey: roomsKey });
    });
    return () => {
      if (peekEcho() === echo) echo.leave(name);
    };
  }, [meId, qc]);

  // Channel per room: subscribe yang baru, leave yang hilang.
  const idsKey = roomIds.join(',');
  useEffect(() => {
    if (!meId) return;
    const echo = getEcho();
    if (!echo) return;

    const wanted = new Set(idsKey ? idsKey.split(',') : []);

    for (const roomId of wanted) {
      if (subscribed.current.has(roomId)) continue;
      subscribed.current.add(roomId);

      echo
        .private(`conversations.${roomId}`)
        .listen('.message.sent', (e: MessageSentEvent) => {
          if (dedupe.current(e.event_id)) return;
          const message = e.message;
          const rid = message.room_id ?? roomId;
          const mine = message.sender?.id === meId;
          const { activeRoomId, clearTyping } = useChatStore.getState();
          const viewing = activeRoomId === rid && document.visibilityState === 'visible';

          upsertMessage(qc, rid, message);
          const known = applyMessageToRoom(qc, rid, message, { incrementUnread: !mine && !viewing });
          if (!known) qc.invalidateQueries({ queryKey: roomsKey });
          if (message.sender) clearTyping(rid, message.sender.id);
        })
        .listen('.conversation.read', (e: ConversationReadEvent) => {
          if (dedupe.current(e.event_id)) return;
          updateRoom(qc, e.room_id, (r) => ({
            ...r,
            unread_count: e.user_id === meId ? 0 : r.unread_count,
            participants: r.participants?.map((p) =>
              p.user?.id === e.user_id ? { ...p, last_read_at: e.read_at } : p,
            ),
          }));
        })
        .listenForWhisper('typing', (e: TypingWhisper) => {
          if (!e?.user_id || e.user_id === meId) return;
          useChatStore.getState().setTyping(roomId, { userId: e.user_id, name: e.name, until: Date.now() + TYPING_MS });
        });
    }

    for (const roomId of [...subscribed.current]) {
      if (!wanted.has(roomId)) {
        echo.leave(`conversations.${roomId}`);
        subscribed.current.delete(roomId);
      }
    }
  }, [idsKey, meId, qc]);

  // Tinggalkan semua channel room saat komponen dilepas.
  useEffect(() => {
    const set = subscribed.current;
    return () => {
      const echo = peekEcho(); // jangan membuat koneksi baru saat logout
      for (const roomId of set) echo?.leave(`conversations.${roomId}`);
      set.clear();
    };
  }, []);

  // Setelah tersambung ulang, pulihkan state dari REST API (event selama putus bisa terlewat).
  useEffect(() => {
    if (status === 'connected') {
      if (wasConnected.current) {
        qc.invalidateQueries({ queryKey: roomsKey });
        qc.invalidateQueries({ queryKey: ['messages'] });
      }
      wasConnected.current = true;
    }
  }, [status, qc]);
}

/** Kirim sinyal "sedang mengetik" (whisper), dibatasi sekali per 2 detik. */
export function useTypingNotifier(roomId: string | null, me: { id: string; name: string } | undefined) {
  const last = useRef(0);
  return () => {
    if (!roomId || !me) return;
    const now = Date.now();
    if (now - last.current < 2000) return;
    last.current = now;
    try {
      peekEcho()?.private(`conversations.${roomId}`).whisper('typing', { user_id: me.id, name: me.name });
    } catch {
      /* channel belum siap; abaikan */
    }
  };
}

/** Hapus indikator mengetik yang sudah lewat waktunya. */
export function useTypingPruner() {
  const hasTyping = useChatStore((s) => Object.keys(s.typing).length > 0);
  useEffect(() => {
    if (!hasTyping) return;
    const t = window.setInterval(() => useChatStore.getState().pruneTyping(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [hasTyping]);
}

