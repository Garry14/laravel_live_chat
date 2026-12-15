'use client';

/* Satu koneksi Echo/Reverb untuk seluruh aplikasi.
   Dibuat setelah login (butuh token untuk otorisasi private channel),
   diputus saat logout. Jangan membuat koneksi baru per komponen. */

import Echo, { type ConnectionStatus } from 'laravel-echo';
import Pusher from 'pusher-js';
import type { ChannelAuthorizationCallback } from 'pusher-js';
import { apiFetch } from '@/lib/api/client';
import { config } from '@/lib/config';

let echo: Echo<'reverb'> | null = null;
let status: ConnectionStatus = 'disconnected';
let unbindStatus: (() => void) | null = null;
const listeners = new Set<() => void>();

function setStatus(next: ConnectionStatus) {
  if (next === status) return;
  status = next;
  listeners.forEach((l) => l());
}

export function getEcho(): Echo<'reverb'> | null {
  if (typeof window === 'undefined') return null;
  if (echo) return echo;
  if (!config.reverb.key) {
    console.warn('[realtime] NEXT_PUBLIC_REVERB_APP_KEY kosong; realtime dimatikan.');
    return null;
  }

  (window as unknown as { Pusher: typeof Pusher }).Pusher = Pusher;

  echo = new Echo({
    broadcaster: 'reverb',
    key: config.reverb.key,
    wsHost: config.reverb.host,
    wsPort: config.reverb.port,
    wssPort: config.reverb.port,
    forceTLS: config.reverb.scheme === 'https',
    enabledTransports: ['ws', 'wss'],
    // Otorisasi private channel lewat POST /api/broadcasting/auth dengan token Bearer.
    authorizer: (channel: { name: string }) => ({
      authorize: (socketId: string, callback: ChannelAuthorizationCallback) => {
        apiFetch<{ auth: string; channel_data?: string }>('/api/broadcasting/auth', {
          method: 'POST',
          body: { socket_id: socketId, channel_name: channel.name },
        })
          .then((data) => callback(null, data))
          .catch((err) => callback(err instanceof Error ? err : new Error(String(err)), null));
      },
    }),
  });

  setStatus(echo.connectionStatus());
  unbindStatus = echo.connector.onConnectionChange((s) => setStatus(s));
  return echo;
}

/** Instance yang sedang aktif tanpa membuat koneksi baru (untuk cleanup). */
export function peekEcho(): Echo<'reverb'> | null {
  return echo;
}

export function disconnectEcho() {
  unbindStatus?.();
  unbindStatus = null;
  if (echo) {
    try {
      echo.disconnect(); // menutup socket sekaligus semua channel
    } catch {
      /* abaikan */
    }
  }
  echo = null;
  setStatus('disconnected');
}

export function getConnectionStatus(): ConnectionStatus {
  return status;
}

export function subscribeConnectionStatus(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
