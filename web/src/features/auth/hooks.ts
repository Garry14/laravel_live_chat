'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError } from '@/lib/api/client';
import * as api from '@/lib/api/endpoints';
import {
  clearSession,
  isExpired,
  jwtExpiry,
  readSession,
  saveSession,
  subscribeSession,
  updateSessionUser,
  type Session,
} from '@/lib/auth/session';
import { deviceName } from '@/lib/format';
import { disconnectEcho } from '@/lib/realtime/echo';
import type { ApiLoginResponse, ApiUser } from '@/types/api';
import type { LoginValues, RegisterValues } from './schemas';

export type SessionState =
  | { status: 'loading'; session: null }
  | { status: 'authenticated'; session: Session }
  | { status: 'guest'; session: null };

const subscribe = (cb: () => void) => subscribeSession(() => cb());

/** Status login dari localStorage. Di server (SSR) selalu "loading". */
export function useSession(): SessionState {
  const session = useSyncExternalStore(subscribe, readSession, () => undefined);

  // Hapus sesi kedaluwarsa di luar render.
  const expired = !!session && isExpired(session);
  useEffect(() => {
    if (expired) clearSession('expired');
  }, [expired]);

  if (session === undefined) return { status: 'loading', session: null };
  if (!session || expired) return { status: 'guest', session: null };
  return { status: 'authenticated', session };
}

export const meQueryKey = ['auth', 'me'] as const;

/** Data user terbaru dari GET /auth/me (sekaligus memastikan token masih diterima API). */
export function useMe(enabled = true) {
  const s = useSession();
  return useQuery({
    queryKey: meQueryKey,
    queryFn: async () => {
      const user = await api.me();
      updateSessionUser(user);
      return user;
    },
    enabled: enabled && s.status === 'authenticated',
    initialData: s.session?.user,
    initialDataUpdatedAt: 0, // tetap ambil ulang dari API saat dibuka
  });
}

function isLoginResponse(d: ApiLoginResponse | ApiUser): d is ApiLoginResponse {
  return typeof (d as ApiLoginResponse).token === 'string';
}

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    meta: { silent: true },
    mutationFn: async (values: LoginValues) => {
      const data = await api.login({
        email: values.email,
        password: values.password,
        remember: values.remember,
        device_name: deviceName(),
      });

      if (!isLoginResponse(data)) {
        // API menjawab dengan mode cookie (session), bukan token.
        throw new ApiError(
          500,
          'API tidak mengembalikan token. Matikan statefulApi() di api/bootstrap/app.php (lihat PANDUAN).',
          data,
        );
      }

      const session: Session = {
        token: data.token!,
        tokenType: data.token_type ?? 'Bearer',
        expiresAt: data.expires_at ?? jwtExpiry(data.token!),
        user: data.user,
      };
      return session;
    },
    onSuccess: (session) => {
      qc.clear();
      saveSession(session);
      qc.setQueryData(meQueryKey, session.user);
    },
  });
}

export function useRegister() {
  const login = useLogin();
  return useMutation({
    meta: { silent: true },
    mutationFn: async (values: RegisterValues) => {
      await api.register(values);
      // Langsung masuk setelah akun dibuat.
      return login.mutateAsync({ email: values.email, password: values.password, remember: true });
    },
  });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    meta: { silent: true },
    mutationFn: async () => {
      try {
        await api.logout(); // cabut token di server
      } catch {
        /* tetap keluar di sisi client walau API gagal */
      }
    },
    onSettled: () => {
      disconnectEcho();
      clearSession('logout');
      qc.clear();
    },
  });
}
