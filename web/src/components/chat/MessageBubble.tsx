import type { ReactNode } from 'react';
import { avatarText, type AvatarColor } from '@/lib/avatar';
import { cn } from '@/lib/utils';
import type { ChatFile } from '@/types/chat';
import { FileCard } from './FileCard';

type MessageBubbleProps = {
  /** true = pesan saya (kanan, hijau); false = pesan orang lain (kiri, putih) */
  mine?: boolean;
  /** Nama pengirim; tampilkan hanya di room grup/support */
  author?: string;
  authorColor?: AvatarColor;
  /** Isi pesan yang dibalas */
  replyTo?: string;
  file?: ChatFile;
  time: string;
  /** Status baca, mis. "Dibaca", "Terkirim" (hanya pesan saya) */
  status?: string;
  children?: ReactNode;
};

export function MessageBubble({
  mine = false,
  author,
  authorColor = 'ink',
  replyTo,
  file,
  time,
  status,
  children,
}: MessageBubbleProps) {
  return (
    <div className={cn('flex max-w-[min(520px,78%)] flex-col gap-1', mine ? 'items-end self-end' : 'self-start')}>
      {!mine && author && <span className={cn('text-xs font-semibold', avatarText[authorColor])}>{author}</span>}

      {file && <FileCard file={file} />}

      {children && (
        <div
          className={cn(
            'px-3 py-[9px] leading-[1.45] whitespace-pre-wrap [overflow-wrap:anywhere]',
            mine
              ? 'rounded-[14px] rounded-tr-[4px] bg-primary text-primary-foreground'
              : 'rounded-[14px] rounded-tl-[4px] border border-border bg-background',
          )}
        >
          {replyTo && (
            <div className="mb-1.5 rounded-md bg-muted px-2 py-1.5 text-xs text-muted-foreground">Membalas: {replyTo}</div>
          )}
          {children}
        </div>
      )}

      <span className="text-[11px] text-subtle-foreground">
        {time}
        {mine && status ? ` · ${status}` : ''}
      </span>
    </div>
  );
}
