'use client';

import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { downloadAttachment } from '@/lib/api/endpoints';
import type { ApiAttachment } from '@/types/api';

/** Lampiran ada di private storage, jadi harus diambil dengan token lalu dijadikan blob URL. */
export function useAttachmentObjectUrl(attachment: ApiAttachment | undefined, enabled = true) {
  return useQuery({
    queryKey: ['attachment-blob', attachment?.id],
    queryFn: async () => URL.createObjectURL(await downloadAttachment(attachment!.url)),
    enabled: enabled && !!attachment?.url,
    staleTime: Infinity,
    gcTime: 10 * 60_000,
  });
}

export async function saveAttachment(attachment: ApiAttachment) {
  try {
    const blob = await downloadAttachment(attachment.url);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = attachment.original_name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Gagal mengunduh lampiran.');
  }
}

export const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'csv', 'zip'];
export const MAX_FILES = 5;
export const MAX_FILE_BYTES = 10 * 1024 * 1024;

/** Validasi sama dengan StoreMessageRequest di API. Return pesan error atau null. */
export function validateFiles(current: File[], incoming: File[]): { files: File[]; error: string | null } {
  const accepted: File[] = [];
  let error: string | null = null;
  for (const f of incoming) {
    const ext = f.name.split('.').pop()?.toLowerCase() ?? '';
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      error = `Tipe file .${ext || '?'} tidak didukung.`;
      continue;
    }
    if (f.size > MAX_FILE_BYTES) {
      error = `${f.name} lebih dari 10 MB.`;
      continue;
    }
    if (current.length + accepted.length >= MAX_FILES) {
      error = 'Maksimal 5 lampiran per pesan.';
      break;
    }
    accepted.push(f);
  }
  return { files: [...current, ...accepted], error };
}
