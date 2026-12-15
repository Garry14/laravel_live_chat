'use client';

/* Pengecekan login di sisi client. Token ada di localStorage, jadi tidak bisa dicek di
   server/proxy Next.js. Halaman dirender setelah status login diketahui. */

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { clearSession, subscribeSession } from '@/lib/auth/session';
import { disconnectEcho } from '@/lib/realtime/echo';
import { useSession } from './hooks';

export const HOME_PATH = '/chat';
export const LOGIN_PATH = '/login';

function FullScreenLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center" role="status" aria-label="Memuat">
      <span className="size-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    </div>
  );
}

/** Untuk halaman yang wajib login (workspace). */
export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const qc = useQueryClient();
  const s = useSession();

  // Arahkan ke login kalau belum/tidak lagi login.
  useEffect(() => {
    if (s.status === 'guest') {
      disconnectEcho();
      qc.clear();
      router.replace(LOGIN_PATH);
    }
  }, [s.status, router, qc]);

  // Beri tahu alasan keluar otomatis (token kedaluwarsa / ditolak API).
  useEffect(
    () =>
      subscribeSession((reason) => {
        if (reason === 'expired') toast.info('Sesi Anda sudah kedaluwarsa. Silakan masuk lagi.');
        if (reason === 'unauthorized') toast.info('Sesi Anda sudah berakhir. Silakan masuk lagi.');
      }),
    [],
  );

  // Keluar otomatis tepat saat token kedaluwarsa.
  const expiresAt = s.session?.expiresAt;
  useEffect(() => {
    if (!expiresAt) return;
    const ms = Date.parse(expiresAt) - Date.now();
    if (!Number.isFinite(ms)) return;
    // setTimeout maksimal ±24,8 hari.
    const timer = window.setTimeout(() => clearSession('expired'), Math.min(Math.max(ms, 0), 2_147_000_000));
    return () => window.clearTimeout(timer);
  }, [expiresAt]);

  if (s.status !== 'authenticated') return <FullScreenLoader />;
  return <>{children}</>;
}

/** Untuk halaman login/daftar: kalau sudah login, langsung ke chat. */
export function GuestGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const s = useSession();

  useEffect(() => {
    if (s.status === 'authenticated') router.replace(HOME_PATH);
  }, [s.status, router]);

  if (s.status !== 'guest') return <FullScreenLoader />;
  return <>{children}</>;
}

/** Halaman "/": login → /chat, belum → /login. */
export function RootRedirect() {
  const router = useRouter();
  const s = useSession();

  useEffect(() => {
    if (s.status === 'authenticated') router.replace(HOME_PATH);
    if (s.status === 'guest') router.replace(LOGIN_PATH);
  }, [s.status, router]);

  return <FullScreenLoader />;
}
