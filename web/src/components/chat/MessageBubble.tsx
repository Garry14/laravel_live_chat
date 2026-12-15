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
  /** Beberapa lampiran sekaligus */
  files?: ChatFile[];
  /** Konten media (mis. gambar) di atas bubble teks */
  media?: ReactNode;
  time: string;
  /** Status baca, mis. "Dibaca", "Terkirim" (hanya pesan saya) */
  status?: string;
  /** Tampilan status gagal (merah) */
  failed?: boolean;
  /** Aksi kecil di baris waktu, mis. tombol "Balas" (muncul saat hover/focus) */
  actions?: ReactNode;
  children?: ReactNode;
};

export function MessageBubble({
  mine = false,
  author,
  authorColor = 'ink',
  replyTo,
  file,
  files,
  media,
  time,
  status,
  failed,
  actions,
  children,
}: MessageBubbleProps) {
  const allFiles = [...(file ? [file] : []), ...(files ?? [])];
  const hasText = children !== undefined && children !== null && children !== '';

  return (
    <div className={cn('group/msg flex max-w-[min(520px,78%)] flex-col gap-1', mine ? 'items-end self-end' : 'self-start')}>
      {!mine && author && <span className={cn('text-xs font-semibold', avatarText[authorColor])}>{author}</span>}

      {media}

      {allFiles.map((f, i) => (
        <FileCard key={`${f.name}-${i}`} file={f} />
      ))}

      {(hasText || (replyTo && allFiles.length === 0 && !media)) && (
        <div
          className={cn(
            'px-3 py-[9px] leading-[1.45] whitespace-pre-wrap [overflow-wrap:anywhere]',
            mine
              ? 'rounded-[14px] rounded-tr-[4px] bg-primary text-primary-foreground'
              : 'rounded-[14px] rounded-tl-[4px] border border-border bg-background',
          )}
        >
          {replyTo && (
            <div
              className={cn(
                'mb-1.5 rounded-md px-2 py-1.5 text-xs',
                mine ? 'bg-primary-hover text-primary-ink-soft' : 'bg-muted text-muted-foreground',
              )}
            >
              Membalas: {replyTo}
            </div>
          )}
          {children}
        </div>
      )}

      <span className={cn('flex items-center gap-1.5 text-[11px] text-subtle-foreground', mine && 'flex-row-reverse')}>
        <span className={cn(failed && 'text-destructive')}>
          {time}
          {mine && status ? ` · ${status}` : ''}
        </span>
        {actions && (
          <span
            className={cn(
              'flex items-center gap-1.5 transition-opacity',
              failed ? 'opacity-100' : 'opacity-0 group-focus-within/msg:opacity-100 group-hover/msg:opacity-100',
            )}
          >
            {actions}
          </span>
        )}
      </span>
    </div>
  );
}
