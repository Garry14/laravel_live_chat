/* Bentuk data dari Laravel API v1 (lihat api/app/Http/Resources). */

export type RoomType = 'direct' | 'group' | 'support';
export type RoomStatus = 'active' | 'archived' | 'closed';
export type MessageType = 'text' | 'image' | 'file' | 'system';
export type ParticipantRole = 'owner' | 'admin' | 'member' | 'agent';

export type ApiUser = {
  id: string;
  name: string;
  email?: string;
  avatar: string | null;
  status: 'active' | 'inactive' | 'suspended' | null;
  last_seen_at: string | null;
  created_at: string | null;
};

export type ApiUserSummary = {
  id: string;
  name: string;
  avatar: string | null;
};

export type ApiParticipant = {
  user?: ApiUserSummary;
  role: ParticipantRole | null;
  joined_at: string | null;
  last_read_at: string | null;
};

export type ApiAttachment = {
  id: string;
  original_name: string;
  mime_type: string;
  size: number;
  url: string;
};

export type ApiReplyTo = {
  id: string;
  body: string;
  sender: ApiUserSummary | null;
} | null;

export type ApiMessage = {
  id: string;
  room_id?: string;
  client_message_id: string | null;
  type: MessageType | null;
  body: string | null;
  sender?: ApiUserSummary;
  reply_to?: ApiReplyTo;
  attachments?: ApiAttachment[];
  edited_at: string | null;
  created_at: string | null;
};

export type ApiRoom = {
  id: string;
  type: RoomType | null;
  name: string | null;
  description: string | null;
  status: RoomStatus | null;
  participants?: ApiParticipant[];
  last_message?: ApiMessage | null;
  last_message_at: string | null;
  unread_count?: number;
  created_at: string | null;
};

export type ApiDevice = {
  id: string;
  device_name: string;
  device_type: string;
  last_active_at: string | null;
  created_at: string | null;
};

export type ApiLoginResponse = {
  user: ApiUser;
  device?: ApiDevice;
  token?: string;
  token_type?: string;
  /** Opsional: diisi kalau backend mengatur masa berlaku token (lihat PANDUAN). */
  expires_at?: string | null;
};

/** Pagination biasa (paginate) dari Laravel resource collection. */
export type Paginated<T> = {
  data: T[];
  links: { first: string | null; last: string | null; prev: string | null; next: string | null };
  meta: { current_page: number; last_page: number; per_page: number; total: number };
};

/** Cursor pagination (cursorPaginate) dari Laravel resource collection. */
export type CursorPaginated<T> = {
  data: T[];
  links: { first: string | null; last: string | null; prev: string | null; next: string | null };
  meta: { path: string; per_page: number; next_cursor: string | null; prev_cursor: string | null };
};

/* ---- Payload event realtime (OutboxBroadcast) ---- */

export type MessageSentEvent = {
  event_id: string;
  message: ApiMessage;
};

export type ConversationReadEvent = {
  event_id: string;
  room_id: string;
  user_id: string;
  last_read_message_id: string;
  read_at: string;
};

export type RoomCreatedEvent = {
  event_id: string;
  room_id: string;
  type: RoomType;
  name: string | null;
};

export type TypingWhisper = {
  user_id: string;
  name: string;
};
