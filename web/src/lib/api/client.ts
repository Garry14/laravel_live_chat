const API = process.env.NEXT_PUBLIC_API_URL!;

function xsrfToken() {
  const m = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/);
  return m ? decodeURIComponent(m[1]) : '';
}

export async function ensureCsrf() {
  await fetch(`${API}/sanctum/csrf-cookie`, { credentials: 'include' });
}

export async function apiFetch<T = unknown>(path: string, init: RequestInit = {}): Promise<T> {
  const isForm = init.body instanceof FormData;
  const res = await fetch(`${API}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(isForm ? {} : { 'Content-Type': 'application/json' }),
      'X-XSRF-TOKEN': xsrfToken(),
      ...init.headers,
    },
  });
  if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status}`), { status: res.status, data: await res.json().catch(() => null) });
  return (res.status === 204 ? null : await res.json()) as T;
}