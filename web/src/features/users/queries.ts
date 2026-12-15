'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { searchUsers } from '@/lib/api/endpoints';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';

/** Cari user aktif (GET /api/v1/users?search=). */
export function useUserSearch(search: string, enabled = true) {
  const q = useDebouncedValue(search.trim(), 300);
  return useQuery({
    queryKey: ['users', q],
    queryFn: async () => (await searchUsers(q, 20)).data,
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}
