/* Satu tempat untuk base URL, header Authorization, dan pemetaan error API.
   Login memakai token Bearer yang disimpan di localStorage (lib/auth/session.ts),
   jadi tidak ada cookie, CSRF, atau credentials: 'include'. */

import { config } from '@/lib/config';
import { clearSession, getToken } from '@/lib/auth/session';

export type FieldErrors = Record<string, string[]>;

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(status: number, message: string, data: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }

  /** Error validasi Laravel (422): { errors: { field: [pesan] } } */
  get fieldErrors(): FieldErrors {
    const d = this.data as { errors?: FieldErrors } | null;
    return d?.errors ?? {};
  }

  firstFieldError(field: string): string | undefined {
    return this.fieldErrors[field]?.[0];
  }
}

/** Gabungkan path dengan NEXT_PUBLIC_API_URL. URL absolut dari API (mis. url lampiran)
    diambil path-nya saja, supaya tetap benar walau APP_URL di backend berbeda. */
export function apiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) {
    const u = new URL(path);
    return `${config.apiUrl}${u.pathname}${u.search}`;
  }
  return `${config.apiUrl}${path.startsWith('/') ? path : `/${path}`}`;
}

type ApiFetchInit = Omit<RequestInit, 'body'> & {
  /** Objek biasa dikirim sebagai JSON; FormData dikirim sebagai multipart. */
  body?: BodyInit | Record<string, unknown> | null;
  /** false = jangan kirim token (login/daftar). Default true. */
  auth?: boolean;
};

function buildRequest(init: ApiFetchInit): RequestInit {
  const { body, auth = true, headers, ...rest } = init;
  const h = new Headers(headers);
  h.set('Accept', 'application/json');

  let finalBody: BodyInit | null | undefined;
  if (body && typeof body === 'object' && !(body instanceof FormData) && !(body instanceof Blob) && !(body instanceof URLSearchParams)) {
    h.set('Content-Type', 'application/json');
    finalBody = JSON.stringify(body);
  } else {
    finalBody = body as BodyInit | null | undefined;
  }

  const token = auth ? getToken() : null;
  if (token) h.set('Authorization', `Bearer ${token}`);

  return { ...rest, headers: h, body: finalBody, credentials: 'omit' };
}

function messageFor(status: number, data: unknown): string {
  const msg = (data as { message?: string } | null)?.message;
  if (status === 0) return 'Tidak bisa menghubungi server API.';
  if (status === 401) return 'Sesi Anda sudah berakhir. Silakan masuk lagi.';
  if (status === 403) return msg || 'Anda tidak punya akses.';
  if (status === 404) return msg || 'Data tidak ditemukan.';
  if (status === 413) return 'Ukuran file terlalu besar.';
  if (status === 419) return 'API masih memakai mode cookie/CSRF. Lihat PANDUAN bagian backend.';
  if (status === 429) return 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.';
  if (status >= 500) return 'Terjadi kesalahan di server.';
  return msg || `Permintaan gagal (HTTP ${status}).`;
}

async function send(path: string, init: ApiFetchInit): Promise<Response> {
  const hadToken = init.auth !== false && !!getToken();
  let res: Response;
  try {
    res = await fetch(apiUrl(path), buildRequest(init));
  } catch (err) {
    throw new ApiError(0, messageFor(0, null), err);
  }

  if (res.status === 401 && hadToken) {
    // Token tidak berlaku lagi (dicabut/kedaluwarsa) → keluar dari semua tab.
    clearSession('unauthorized');
  }

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new ApiError(res.status, messageFor(res.status, data), data);
  }
  return res;
}

export async function apiFetch<T = unknown>(path: string, init: ApiFetchInit = {}): Promise<T> {
  const res = await send(path, init);
  if (res.status === 204) return null as T;
  const text = await res.text();
  return (text ? JSON.parse(text) : null) as T;
}

/** Unduh file yang dilindungi token (mis. lampiran) sebagai Blob. */
export async function apiFetchBlob(path: string, init: ApiFetchInit = {}): Promise<Blob> {
  const res = await send(path, { ...init, headers: { ...(init.headers as Record<string, string>), Accept: '*/*' } });
  return res.blob();
}
