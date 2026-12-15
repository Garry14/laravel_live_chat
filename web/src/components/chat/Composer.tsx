'use client';

import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { ArrowRight, Paperclip, Reply, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/Icon';
import { Textarea } from '@/components/ui/Textarea';
import { ALLOWED_EXTENSIONS, MAX_FILES, validateFiles } from '@/features/messages/attachments';
import { newClientMessageId, useSendMessage } from '@/features/messages/queries';
import { useTypingNotifier } from '@/features/realtime/hooks';
import { fileLabel } from '@/lib/format';
import { useChatStore } from '@/stores/chat';
import type { ApiRoom, ApiUser } from '@/types/api';

const ACCEPT = ALLOWED_EXTENSIONS.map((e) => `.${e}`).join(',');

export function Composer({ room, me }: { room: ApiRoom; me: ApiUser }) {
  const draft = useChatStore((s) => s.drafts[room.id] ?? '');
  const setDraft = useChatStore((s) => s.setDraft);
  const replyTo = useChatStore((s) => s.replyTo[room.id]);
  const setReplyTo = useChatStore((s) => s.setReplyTo);

  const [files, setFiles] = useState<File[]>([]);
  const fileInput = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);

  const send = useSendMessage(me);
  const notifyTyping = useTypingNotifier(room.id, me);

  const closed = room.status === 'closed' || room.status === 'archived';

  function submit(e?: FormEvent) {
    e?.preventDefault();
    const body = draft.trim();
    if (!body && files.length === 0) return;

    send.mutate(
      {
        room_id: room.id,
        body: body || undefined,
        client_message_id: newClientMessageId(),
        reply_to_id: replyTo?.id,
        attachments: files,
      },
      { onError: (err) => toast.error(err.message) },
    );

    setDraft(room.id, '');
    setReplyTo(room.id, undefined);
    setFiles([]);
    textRef.current?.focus();
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  }

  function onPickFiles(list: FileList | null) {
    if (!list?.length) return;
    const { files: next, error } = validateFiles(files, Array.from(list));
    setFiles(next);
    if (error) toast.error(error);
    if (fileInput.current) fileInput.current.value = '';
  }

  if (closed) {
    return (
      <div className="shrink-0 border-t border-border bg-background px-5 py-4 text-center text-muted-foreground">
        Room ini sudah {room.status === 'closed' ? 'ditutup' : 'diarsipkan'}. Pesan baru tidak bisa dikirim.
      </div>
    );
  }

  const canSend = draft.trim().length > 0 || files.length > 0;

  return (
    <form className="shrink-0 border-t border-border bg-background px-5 pt-3 pb-4" onSubmit={submit}>
      {replyTo && (
        <div className="mb-2 flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
          <Icon icon={Reply} size="sm" className="text-primary" />
          <span className="min-w-0 flex-1 truncate">
            Membalas <strong className="font-semibold text-foreground-2">{replyTo.senderName}</strong>: {replyTo.body}
          </span>
          <Button variant="ghost" size="icon-sm" className="size-7" aria-label="Batal membalas" onClick={() => setReplyTo(room.id, undefined)}>
            <Icon icon={X} size="sm" />
          </Button>
        </div>
      )}

      {files.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-2" aria-label="Lampiran terpilih">
          {files.map((f, i) => (
            <li
              key={`${f.name}-${i}`}
              className="flex max-w-60 items-center gap-2 rounded-lg border border-primary-line bg-accent py-1 pr-1 pl-2.5 text-xs"
            >
              <span className="min-w-0 flex-1 truncate font-medium text-foreground">{f.name}</span>
              <span className="shrink-0 text-muted-foreground">{fileLabel(f.name, f.size).split(' · ')[1]}</span>
              <Button
                variant="ghost"
                size="icon-sm"
                className="size-6"
                aria-label={`Hapus ${f.name}`}
                onClick={() => setFiles((cur) => cur.filter((_, j) => j !== i))}
              >
                <Icon icon={X} size="sm" />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-end gap-2 rounded-xl border border-input bg-background py-1.5 pr-1.5 pl-2 focus-within:border-ring">
        <input
          ref={fileInput}
          type="file"
          multiple
          accept={ACCEPT}
          className="hidden"
          onChange={(e) => onPickFiles(e.target.files)}
        />
        <Button
          variant="ghost"
          size="icon"
          aria-label="Lampirkan file"
          onClick={() => fileInput.current?.click()}
          disabled={files.length >= MAX_FILES}
        >
          <Icon icon={Paperclip} size="lg" />
        </Button>
        <label htmlFor="message-input" className="sr-only">
          Tulis pesan
        </label>
        <Textarea
          id="message-input"
          ref={textRef}
          variant="bare"
          autoComplete="off"
          placeholder="Tulis pesan…"
          maxRows={6}
          maxLength={5000}
          value={draft}
          onChange={(e) => {
            setDraft(room.id, e.target.value);
            if (e.target.value) notifyTyping();
          }}
          onKeyDown={onKeyDown}
          onPaste={(e) => {
            if (e.clipboardData.files.length) {
              e.preventDefault();
              onPickFiles(e.clipboardData.files);
            }
          }}
        />
        <Button type="submit" disabled={!canSend}>
          Kirim <Icon icon={ArrowRight} size="sm" />
        </Button>
      </div>
      <p className="mt-1.5 text-xs text-subtle-foreground">
        Enter untuk kirim · Shift+Enter baris baru · Lampiran maks. 5 file, 10 MB per file
      </p>
    </form>
  );
}
