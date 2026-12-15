'use client';

import { useEffect, useState } from 'react';

/** Nilai yang baru berubah setelah `delay` ms tanpa perubahan (mis. untuk pencarian). */
export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(t);
  }, [value, delay]);
  return debounced;
}
