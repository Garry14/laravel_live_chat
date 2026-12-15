/* Mengubah data room dari API menjadi teks siap tampil. */

import { formatRoomTime, initials } from '@/lib/format';
import type { ApiMessage, ApiRoom } from '@/types/api';
import type { RoomSummary } from '@/types/chat';

const ROLE_LABEL: Record<string, string> = {
  owner: 'Pemilik',
  admin: 'Admin',
  member: 'Anggota',
  agent: 'Agen',
};

const STATUS_LABEL: Record<string, string> = {
  active: 'Terbuka',
  closed: 'Ditutup',
  archived: 'Diarsipkan',
};

export function roleLabel(role: string | null | undefined) {
  return role ? (ROLE_LABEL[role] ?? role) : '';
}

export function otherParticipants(room: ApiRoom, meId: string | undefined) {
  return (room.participants ?? []).filter((p) => p.user && p.user.id !== meId);
}

export function roomName(room: ApiRoom, meId: string | undefined): string {
  if (room.name) return room.name;
  const others = otherParticipants(room, meId);
  if (room.type === 'direct') return others[0]?.user?.name ?? 'Percakapan';
  if (room.type === 'support') return 'Support';
  const names = others.map((p) => p.user!.name.split(' ')[0]);
  return names.length ? names.slice(0, 3).join(', ') + (names.length > 3 ? ` +${names.length - 3}` : '') : 'Grup';
}

export function roomSubtitle(room: ApiRoom, meId: string | undefined): string {
  const count = room.participants?.length ?? 0;
  if (room.type === 'group') return `${count} anggota · Grup`;
  if (room.type === 'support') {
    const agents = (room.participants ?? []).filter((p) => p.role === 'agent' && p.user).map((p) => p.user!.name.split(' ')[0]);
    const status = room.status ? STATUS_LABEL[room.status] ?? room.status : '';
    return ['Support', status, agents.length ? `Agen: ${agents.join(', ')}` : 'Menunggu agen'].filter(Boolean).join(' · ');
  }
  const other = otherParticipants(room, meId)[0]?.user;
  return other ? 'Personal' : 'Percakapan personal';
}

export function messagePreview(message: ApiMessage | null | undefined, room: ApiRoom, meId: string | undefined): string {
  if (!message) return room.description ?? 'Belum ada pesan.';
  const files = message.attachments ?? [];
  let text = (message.body ?? '').replace(/\s+/g, ' ').trim();
  if (!text && files.length) {
    text = message.type === 'image' ? 'Mengirim gambar' : `Lampiran: ${files[0].original_name}`;
  }
  if (!text) text = 'Pesan';
  if (message.type === 'system') return text;

  const senderId = message.sender?.id;
  if (senderId && senderId === meId) return `Anda: ${text}`;
  if (room.type !== 'direct' && message.sender?.name) return `${message.sender.name.split(' ')[0]}: ${text}`;
  return text;
}

export function toRoomSummary(room: ApiRoom, meId: string | undefined): RoomSummary {
  const name = roomName(room, meId);
  return {
    id: room.id,
    type: room.type ?? 'direct',
    name,
    initials: initials(name),
    time: formatRoomTime(room.last_message_at ?? room.created_at),
    unread: room.unread_count ?? 0,
    last: messagePreview(room.last_message, room, meId),
  };
}

export function roomMatches(room: ApiRoom, summary: RoomSummary, query: string) {
  if (!query) return true;
  const q = query.toLowerCase();
  return summary.name.toLowerCase().includes(q) || summary.last.toLowerCase().includes(q) || (room.description ?? '').toLowerCase().includes(q);
}
