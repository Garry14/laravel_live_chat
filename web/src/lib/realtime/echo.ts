'use client';
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';
import type { ChannelAuthorizationCallback } from 'pusher-js';
import { apiFetch } from '@/lib/api/client';

let echo: Echo<'reverb'> | null = null;

export function getEcho() {
  if (typeof window === 'undefined') return null;
  if (echo) return echo;
  (window as any).Pusher = Pusher;
  const port = Number(process.env.NEXT_PUBLIC_REVERB_PORT ?? 8080);
  echo = new Echo({
    broadcaster: 'reverb',
    key: process.env.NEXT_PUBLIC_REVERB_APP_KEY,
    wsHost: process.env.NEXT_PUBLIC_REVERB_HOST,
    wsPort: port,
    wssPort: port,
    forceTLS: process.env.NEXT_PUBLIC_REVERB_SCHEME === 'https',
    enabledTransports: ['ws', 'wss'],
    authorizer: (channel: { name: string }) => ({
      authorize: (socketId: string, callback: ChannelAuthorizationCallback) => {
        apiFetch<{ auth: string; channel_data?: string }>('/api/broadcasting/auth', {
          method: 'POST',
          body: JSON.stringify({ socket_id: socketId, channel_name: channel.name }),
        })
          .then((data) => callback(null, data))
          .catch((err) => callback(err instanceof Error ? err : new Error(String(err)), null));
      },
    }),
  });
  return echo;
}