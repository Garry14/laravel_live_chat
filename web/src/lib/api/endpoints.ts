/* Helper endpoint API v1. Satu fungsi = satu endpoint. */

import { apiFetch, apiFetchBlob } from './client';
import type {
  ApiLoginResponse,
  ApiMessage,
  ApiRoom,
  ApiUser,
  CursorPaginated,
  Paginated,
  RoomType,
} from '@/types/api';

type Data<T> = { data: T };

/* ---------- Auth ---------- */

export type LoginInput = {
  email: string;
  password: string;
  remember?: boolean;
  device_name: string;
  device_type?: 'web';
};

export async function login(input: LoginInput) {
  const res = await apiFetch<Data<ApiLoginResponse | ApiUser>>('/api/v1/auth/login', {
    method: 'POST',
    body: { ...input, device_type: 'web' },
    auth: false,
  });
  return res.data;
}

export async function logout() {
  await apiFetch('/api/v1/auth/logout', { method: 'POST' });
}

export async function me() {
  return (await apiFetch<Data<ApiUser>>('/api/v1/auth/me')).data;
}

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
};

export async function register(input: RegisterInput) {
  return (await apiFetch<Data<ApiUser>>('/api/v1/users', { method: 'POST', body: input, auth: false })).data;
}

/* ---------- Users ---------- */

export async function searchUsers(search: string, perPage = 20) {
  const qs = new URLSearchParams({ per_page: String(perPage) });
  if (search.trim()) qs.set('search', search.trim());
  return apiFetch<Paginated<ApiUser>>(`/api/v1/users?${qs}`);
}

/* ---------- Rooms ---------- */

export async function listRooms(page = 1, perPage = 50) {
  return apiFetch<Paginated<ApiRoom>>(`/api/v1/rooms?page=${page}&per_page=${perPage}`);
}

export async function getRoom(roomId: string) {
  return (await apiFetch<Data<ApiRoom>>(`/api/v1/rooms/${roomId}`)).data;
}

export type CreateRoomInput = {
  type: RoomType;
  name?: string;
  description?: string;
  participant_ids?: string[];
};

export async function createRoom(input: CreateRoomInput) {
  return (await apiFetch<Data<ApiRoom>>('/api/v1/rooms', { method: 'POST', body: input })).data;
}

export async function markRoomRead(roomId: string, messageId: string) {
  return apiFetch(`/api/v1/rooms/${roomId}/read`, { method: 'POST', body: { message_id: messageId } });
}

/* ---------- Messages ---------- */

export async function listMessages(roomId: string, cursor?: string | null, perPage = 30) {
  const qs = new URLSearchParams({ per_page: String(perPage) });
  if (cursor) qs.set('cursor', cursor);
  return apiFetch<CursorPaginated<ApiMessage>>(`/api/v1/rooms/${roomId}/messages?${qs}`);
}

export type SendMessageInput = {
  room_id: string;
  body?: string;
  client_message_id: string;
  reply_to_id?: string;
  attachments?: File[];
};

export async function sendMessage(input: SendMessageInput) {
  const { attachments = [], ...rest } = input;

  if (attachments.length === 0) {
    return (await apiFetch<Data<ApiMessage>>('/api/v1/messages', { method: 'POST', body: rest })).data;
  }

  const form = new FormData();
  Object.entries(rest).forEach(([k, v]) => {
    if (v !== undefined && v !== '') form.append(k, String(v));
  });
  attachments.forEach((f) => form.append('attachments[]', f));
  return (await apiFetch<Data<ApiMessage>>('/api/v1/messages', { method: 'POST', body: form })).data;
}

export function downloadAttachment(url: string) {
  return apiFetchBlob(url);
}
