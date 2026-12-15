'use client';

import { useSyncExternalStore } from 'react';
import { useConnectionStatus } from '@/features/realtime/hooks';
import { StatusPill } from './StatusPill';

function subscribe(cb: () => void) {
  window.addEventListener('online', cb);
  window.addEventListener('offline', cb);
  return () => {
    window.removeEventListener('online', cb);
    window.removeEventListener('offline', cb);
  };
}

/** Status koneksi Echo/Reverb + status internet browser. */
export function ConnectionStatus() {
  const browserOnline = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  const ws = useConnectionStatus();

  if (browserOnline && ws === 'connected') return <StatusPill status="online" />;
  if (browserOnline && ws === 'connecting') return <StatusPill status="offline" label="Menyambung…" />;
  return <StatusPill status="offline" />;
}
