/* Penyimpanan sesi login di localStorage.

   Isi: token (Bearer), masa berlaku, dan data user terakhir.
   - Kalau token berformat JWT (3 bagian dipisah titik), masa berlaku dibaca dari klaim "exp".
   - Kalau bukan JWT (token Sanctum "id|acak"), masa berlaku diambil dari "expires_at" di
     response login. Kalau API tidak mengirimnya, token dianggap berlaku sampai API membalas 401.

   Semua fungsi di sini hanya jalan di browser. */

import type { ApiUser } from '@/types/api';

const STORAGE_KEY = 'live_chat.session';
const CHANGE_EVENT = 'live-chat:session';

export type Session = {
  token: string;
  tokenType: string;
  /** ISO 8601, atau null kalau tidak diketahui. */
  expiresAt: string | null;
  user: ApiUser;
};

/** Ambil klaim "exp" (detik) dari JWT tanpa memverifikasi tanda tangan. */
export function jwtExpiry(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const json = atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'));
    const payload = JSON.parse(json) as { exp?: number };
    return typeof payload.exp === 'number' ? new Date(payload.exp * 1000).toISOString() : null;
  } catch {
    return null;
  }
}

export function isExpired(session: Pick<Session, 'expiresAt'>, now = Date.now()): boolean {
  if (!session.expiresAt) return false;
  const t = Date.parse(session.expiresAt);
  return Number.isFinite(t) && t <= now;
}

function parse(raw: string | null): Session | null {
  if (!raw) return null;
  try {
    const s = JSON.parse(raw) as Session;
    return s && typeof s.token === 'string' && s.user ? s : null;
  } catch {
    return null;
  }
}

/* Cache supaya useSyncExternalStore mendapat objek yang sama selama isi localStorage sama. */
let cachedRaw: string | null | undefined;
let cachedSession: Session | null = null;

export function readSession(): Session | null {
  if (typeof window === 'undefined') return null;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    raw = null;
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedSession = parse(raw);
  }
  return cachedSession;
}

/** Sesi yang masih berlaku; sesi kedaluwarsa langsung dihapus. */
export function readValidSession(): Session | null {
  const s = readSession();
  if (s && isExpired(s)) {
    clearSession('expired');
    return null;
  }
  return s;
}

export function getToken(): string | null {
  return readValidSession()?.token ?? null;
}

export function saveSession(session: Session) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { reason: 'login' } }));
}

export function updateSessionUser(user: ApiUser) {
  const s = readSession();
  if (!s) return;
  saveSession({ ...s, user: { ...s.user, ...user } });
}

export type ClearReason = 'logout' | 'expired' | 'unauthorized';

export function clearSession(reason: ClearReason = 'logout') {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* abaikan */
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { reason } }));
}

/** Berlangganan perubahan sesi, termasuk dari tab lain (event "storage"). */
export function subscribeSession(callback: (reason?: ClearReason | 'login') => void) {
  const onCustom = (e: Event) => callback((e as CustomEvent).detail?.reason);
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === STORAGE_KEY) callback(e.newValue ? 'login' : 'logout');
  };
  window.addEventListener(CHANGE_EVENT, onCustom);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onCustom);
    window.removeEventListener('storage', onStorage);
  };
}
