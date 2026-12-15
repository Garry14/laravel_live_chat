'use client';

import { useSyncExternalStore } from 'react';
import { StatusPill } from './StatusPill';

function subscribe(cb: () => void) {
  window.addEventListener('online', cb);
  window.addEventListener('offline', cb);
  return () => {
    window.removeEventListener('online', cb);
    window.removeEventListener('offline', cb);
  };
}

/** Sementara memakai navigator.onLine. Nanti ganti dengan status koneksi Echo/Reverb. */
export function ConnectionStatus() {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  return <StatusPill status={online ? 'online' : 'offline'} />;
}
