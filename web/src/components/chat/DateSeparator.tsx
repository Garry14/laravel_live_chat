import { Badge } from '@/components/ui/Badge';

export function DateSeparator({ label }: { label: string }) {
  return (
    <Badge variant="date" className="my-1.5 self-center">
      {label}
    </Badge>
  );
}
