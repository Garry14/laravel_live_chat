export type RoomType = 'direct' | 'group' | 'support';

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
};
