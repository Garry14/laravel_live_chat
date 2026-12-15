import { Badge } from '@/components/ui/badge';

/** Jumlah belum dibaca; tidak tampil kalau 0, "99+" kalau lebih dari 99. */
export function UnreadBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <Badge variant="count" aria-label={`${count} belum dibaca`}>
      {count > 99 ? '99+' : count}
    </Badge>
  );
}
