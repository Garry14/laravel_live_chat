'use client';

import { ImageOff } from 'lucide-react';
import { Icon } from '@/components/ui/Icon';
import { saveAttachment, useAttachmentObjectUrl } from '@/features/messages/attachments';
import type { ApiAttachment } from '@/types/api';

/** Pratinjau gambar lampiran (diambil dengan token). Klik untuk mengunduh. */
export function AttachmentImage({ attachment }: { attachment: ApiAttachment }) {
  const { data: src, isError, isPending } = useAttachmentObjectUrl(attachment);

  if (isError) {
    return (
      <span className="flex h-24 w-48 items-center justify-center gap-2 rounded-xl border border-border bg-muted text-xs text-muted-foreground">
        <Icon icon={ImageOff} size="sm" /> Gambar gagal dimuat
      </span>
    );
  }

  if (isPending || !src) {
    return <span className="block h-40 w-56 animate-pulse rounded-xl bg-muted" aria-label="Memuat gambar" />;
  }

  return (
    <button
      type="button"
      onClick={() => saveAttachment(attachment)}
      className="overflow-hidden rounded-xl border border-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      aria-label={`Unduh ${attachment.original_name}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- blob URL lokal, bukan aset Next */}
      <img src={src} alt={attachment.original_name} className="block max-h-72 max-w-full object-cover" />
    </button>
  );
}
