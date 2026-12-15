'use client';

import { Fragment, useEffect, useMemo, useRef } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { saveAttachment } from '@/features/messages/attachments';
import { flattenMessages, useMessages, useSendMessage, type ChatMessage } from '@/features/messages/queries';
import { avatarColor } from '@/lib/avatar';
import { dayKey, fileLabel, formatDayLabel, formatTime } from '@/lib/format';
import { useChatStore } from '@/stores/chat';
import type { ApiRoom, ApiUser } from '@/types/api';
import { AttachmentImage } from './AttachmentImage';
import { DateSeparator } from './DateSeparator';
import { MessageBubble } from './MessageBubble';

type MessageListProps = {
  room: ApiRoom;
  me: ApiUser;
  /** Kata kunci pencarian di dalam percakapan */
  query?: string;
};

/** Status baca untuk pesan saya, dihitung dari last_read_at peserta lain. */
function readStatus(message: ChatMessage, room: ApiRoom, meId: string): string {
  if (message._local?.status === 'sending') return 'Mengirim…';
  if (message._local?.status === 'failed') return 'Gagal terkirim';
  const sentAt = Date.parse(message.created_at ?? '');
  const others = (room.participants ?? []).filter((p) => p.user && p.user.id !== meId);
  const readers = others.filter((p) => p.last_read_at && Date.parse(p.last_read_at) >= sentAt).length;
  if (readers === 0) return 'Terkirim';
  if (room.type === 'direct' || others.length === 1) return 'Dibaca';
  return `Dibaca ${readers}`;
}

export function MessageList({ room, me, query = '' }: MessageListProps) {
  const { data, isPending, isError, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useMessages(room.id);
  const send = useSendMessage(me);
  const setReplyTo = useChatStore((s) => s.setReplyTo);

  const scrollRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const messages = useMemo(() => {
    const all = flattenMessages(data);
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (m) =>
        (m.body ?? '').toLowerCase().includes(q) ||
        (m.attachments ?? []).some((a) => a.original_name.toLowerCase().includes(q)),
    );
  }, [data, query]);

  // Muat pesan lama otomatis saat menggulir ke paling atas.
  useEffect(() => {
    const root = scrollRef.current;
    const target = sentinelRef.current;
    if (!root || !target || !hasNextPage) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !isFetchingNextPage) fetchNextPage();
      },
      { root, rootMargin: '200px 0px 0px 0px' },
    );
    io.observe(target);
    return () => io.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const showAuthor = room.type !== 'direct';

  return (
    <div ref={scrollRef} aria-live="polite" className="flex min-h-0 flex-1 flex-col-reverse overflow-auto px-6 py-5">
      <div className="flex flex-col gap-2.5">
        <div ref={sentinelRef} />
        {hasNextPage && (
          <Button
            variant="ghost"
            size="sm"
            className="self-center text-xs text-muted-foreground"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
          >
            {isFetchingNextPage ? 'Memuat…' : 'Muat pesan sebelumnya'}
          </Button>
        )}

        {isPending && (
          <div className="flex flex-col gap-2.5" aria-label="Memuat pesan">
            {[60, 40, 70, 35].map((w, i) => (
              <span
                key={i}
                className={`h-10 animate-pulse rounded-[14px] bg-border/70 ${i % 2 ? 'self-end' : 'self-start'}`}
                style={{ width: `${w}%` }}
              />
            ))}
          </div>
        )}

        {isError && (
          <div className="flex flex-col items-center gap-2 py-10 text-center text-muted-foreground">
            <p>{error.message}</p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Coba lagi
            </Button>
          </div>
        )}

        {!isPending && !isError && messages.length === 0 && (
          <p className="py-10 text-center text-subtle-foreground">
            {query ? 'Tidak ada pesan yang cocok.' : 'Belum ada pesan. Mulai percakapan di bawah.'}
          </p>
        )}

        {messages.map((m, i) => {
          const prev = messages[i - 1];
          const day = dayKey(m.created_at);
          const showDate = !prev || dayKey(prev.created_at) !== day;
          const mine = m.sender?.id === me.id;
          const atts = m.attachments ?? [];
          const images = m._local ? [] : atts.filter((a) => a.mime_type.startsWith('image/'));
          const files = atts.filter((a) => !images.includes(a));

          if (m.type === 'system') {
            return (
              <Fragment key={m.id}>
                {showDate && <DateSeparator label={formatDayLabel(m.created_at)} />}
                <Badge variant="date" className="self-center bg-muted">
                  {m.body}
                </Badge>
              </Fragment>
            );
          }

          return (
            <Fragment key={m.client_message_id ?? m.id}>
              {showDate && <DateSeparator label={formatDayLabel(m.created_at)} />}
              <MessageBubble
                mine={mine}
                author={showAuthor ? m.sender?.name : undefined}
                authorColor={m.sender ? avatarColor(m.sender.id) : 'ink'}
                replyTo={m.reply_to ? `${m.reply_to.sender?.name ? `${m.reply_to.sender.name}: ` : ''}${m.reply_to.body}` : undefined}
                time={formatTime(m.created_at)}
                status={mine ? readStatus(m, room, me.id) : undefined}
                failed={m._local?.status === 'failed'}
                media={
                  images.length > 0 ? (
                    <div className={`flex flex-wrap gap-1.5 ${mine ? 'justify-end' : ''}`}>
                      {images.map((a) => (
                        <AttachmentImage key={a.id} attachment={a} />
                      ))}
                    </div>
                  ) : undefined
                }
                files={files.map((a) => ({
                  name: a.original_name,
                  sizeLabel: fileLabel(a.original_name, a.size),
                  onOpen: a.url ? () => saveAttachment(a) : undefined,
                }))}
                actions={
                  m._local?.status === 'failed' ? (
                    <button
                      type="button"
                      className="font-semibold text-destructive opacity-100 hover:underline"
                      onClick={() => send.mutate(m._local!.input)}
                    >
                      Kirim ulang
                    </button>
                  ) : !m._local ? (
                    <button
                      type="button"
                      className="font-semibold text-primary hover:text-primary-hover hover:underline"
                      onClick={() =>
                        setReplyTo(room.id, {
                          id: m.id,
                          body: m.body || atts[0]?.original_name || 'Lampiran',
                          senderName: mine ? 'Anda' : (m.sender?.name ?? ''),
                        })
                      }
                    >
                      Balas
                    </button>
                  ) : undefined
                }
              >
                {m.body || undefined}
              </MessageBubble>
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
