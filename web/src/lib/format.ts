import { differenceInCalendarDays, format, isToday, isYesterday, parseISO } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

function toDate(iso: string | null | undefined): Date | null {
  if (!iso) return null;
  const d = parseISO(iso);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** "10:42" */
export function formatTime(iso: string | null | undefined): string {
  const d = toDate(iso);
  return d ? format(d, 'HH:mm') : '';
}

/** Waktu di daftar room: jam (hari ini), "Kemarin", nama hari (< 7 hari), atau tanggal. */
export function formatRoomTime(iso: string | null | undefined): string {
  const d = toDate(iso);
  if (!d) return '';
  if (isToday(d)) return format(d, 'HH:mm');
  if (isYesterday(d)) return 'Kemarin';
  if (differenceInCalendarDays(new Date(), d) < 7) return format(d, 'EEEE', { locale: localeId });
  return format(d, 'd MMM yyyy', { locale: localeId });
}

/** Label pemisah tanggal: "Hari ini", "Kemarin", atau "15 Desember 2026". */
export function formatDayLabel(iso: string | null | undefined): string {
  const d = toDate(iso);
  if (!d) return '';
  if (isToday(d)) return 'Hari ini';
  if (isYesterday(d)) return 'Kemarin';
  return format(d, 'd MMMM yyyy', { locale: localeId });
}

/** Kunci hari lokal, untuk mengelompokkan pesan per tanggal. */
export function dayKey(iso: string | null | undefined): string {
  const d = toDate(iso);
  return d ? format(d, 'yyyy-MM-dd') : '';
}

/** "2,4 MB" */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '';
  const units = ['B', 'KB', 'MB', 'GB'];
  let v = bytes;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  const n = i === 0 ? String(Math.round(v)) : v.toLocaleString('id-ID', { maximumFractionDigits: 1 });
  return `${n} ${units[i]}`;
}

/** "PDF · 2,4 MB" */
export function fileLabel(name: string, bytes: number): string {
  const ext = name.includes('.') ? name.split('.').pop()!.toUpperCase() : 'FILE';
  return `${ext} · ${formatFileSize(bytes)}`;
}

/** "Andi Pratama" → "AP" */
export function initials(name: string | null | undefined): string {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const s = parts.length === 1 ? parts[0].slice(0, 2) : parts[0][0] + parts[parts.length - 1][0];
  return s.toUpperCase();
}

/** UUID v4 untuk client_message_id (fallback kalau crypto.randomUUID tidak ada). */
export function uuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/** Nama perangkat untuk login token, mis. "Web · Chrome di Windows". */
export function deviceName(): string {
  if (typeof navigator === 'undefined') return 'Web';
  const ua = navigator.userAgent;
  const browser = /Edg\//.test(ua)
    ? 'Edge'
    : /OPR\//.test(ua)
      ? 'Opera'
      : /Firefox\//.test(ua)
        ? 'Firefox'
        : /Chrome\//.test(ua)
          ? 'Chrome'
          : /Safari\//.test(ua)
            ? 'Safari'
            : 'Browser';
  const os = /Windows/.test(ua)
    ? 'Windows'
    : /Android/.test(ua)
      ? 'Android'
      : /iPhone|iPad/.test(ua)
        ? 'iOS'
        : /Mac OS X/.test(ua)
          ? 'macOS'
          : /Linux/.test(ua)
            ? 'Linux'
            : '';
  return `Web · ${browser}${os ? ` di ${os}` : ''}`;
}
