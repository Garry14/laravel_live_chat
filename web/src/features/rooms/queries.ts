'use client';

import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import * as api from '@/lib/api/endpoints';
import type { ApiMessage, ApiRoom } from '@/types/api';

export const roomsKey = ['rooms'] as const;

/** Daftar room milik user, urut pesan terbaru (GET /api/v1/rooms). */
export function useRooms() {
  return useQuery({
    queryKey: roomsKey,
    queryFn: async () => (await api.listRooms(1, 100)).data,
  });
}

function sortRooms(rooms: ApiRoom[]) {
  return [...rooms].sort((a, b) => {
    const ta = Date.parse(a.last_message_at ?? a.created_at ?? '') || 0;
    const tb = Date.parse(b.last_message_at ?? b.created_at ?? '') || 0;
    return tb - ta;
  });
}

export function updateRoom(qc: QueryClient, roomId: string, fn: (room: ApiRoom) => ApiRoom) {
  qc.setQueryData<ApiRoom[]>(roomsKey, (rooms) => rooms?.map((r) => (r.id === roomId ? fn(r) : r)));
}

export function upsertRoom(qc: QueryClient, room: ApiRoom) {
  qc.setQueryData<ApiRoom[]>(roomsKey, (rooms) => {
    if (!rooms) return [room];
    const exists = rooms.some((r) => r.id === room.id);
    return sortRooms(exists ? rooms.map((r) => (r.id === room.id ? { ...r, ...room } : r)) : [room, ...rooms]);
  });
}

/** Perbarui pesan terakhir + unread sebuah room. Return false kalau room belum ada di cache. */
export function applyMessageToRoom(
  qc: QueryClient,
  roomId: string,
  message: ApiMessage,
  opts: { incrementUnread: boolean },
): boolean {
  const rooms = qc.getQueryData<ApiRoom[]>(roomsKey);
  if (!rooms?.some((r) => r.id === roomId)) return false;

  qc.setQueryData<ApiRoom[]>(roomsKey, (list) =>
    sortRooms(
      (list ?? []).map((r) => {
        if (r.id !== roomId) return r;
        const isNewer = !r.last_message_at || Date.parse(message.created_at ?? '') >= Date.parse(r.last_message_at);
        return {
          ...r,
          last_message: isNewer ? message : r.last_message,
          last_message_at: isNewer ? message.created_at : r.last_message_at,
          unread_count: (r.unread_count ?? 0) + (opts.incrementUnread ? 1 : 0),
        };
      }),
    ),
  );
  return true;
}

export function useCreateRoom() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.createRoom,
    onSuccess: (room) => {
      upsertRoom(qc, { unread_count: 0, ...room });
    },
  });
}

export function useMarkRead() {
  const qc = useQueryClient();
  return useMutation({
    meta: { silent: true },
    mutationFn: ({ roomId, messageId }: { roomId: string; messageId: string }) => api.markRoomRead(roomId, messageId),
    onMutate: ({ roomId }) => updateRoom(qc, roomId, (r) => ({ ...r, unread_count: 0 })),
  });
}
