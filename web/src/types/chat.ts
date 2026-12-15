export type { RoomType } from './api';
import type { RoomType } from './api';

/** Data room yang siap tampil di sidebar (RoomItem). */
export type RoomSummary = {
  id: string;
  type: RoomType;
  name: string;
  initials: string;
  online?: boolean;
  time: string;
  unread: number;
  last: string;
};

export type ChatFile = {
  name: string;
  /** Label siap tampil, mis. "PDF · 2,4 MB" */
  sizeLabel: string;
  href?: string;
  /** Kalau diisi, kartu jadi tombol (mis. unduh lewat fetch + token). */
  onOpen?: () => void;
};
