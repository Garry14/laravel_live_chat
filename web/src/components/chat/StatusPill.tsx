import { cn } from '@/lib/utils';

const variants = {
  online: { pill: 'bg-ok-soft text-ok-ink', dot: 'bg-ok', label: 'Realtime terhubung' },
  offline: { pill: 'bg-destructive-soft text-destructive', dot: 'bg-destructive', label: 'Terputus, menyambung ulang…' },
} as const;

type StatusPillProps = {
  status: keyof typeof variants;
  label?: string;
  className?: string;
};

export function StatusPill({ status, label, className }: StatusPillProps) {
  const v = variants[status];
  return (
    <span
      role="status"
      className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-[5px] text-xs font-medium', v.pill, className)}
    >
      <span className={cn('size-[7px] rounded-full', v.dot)} />
      {label ?? v.label}
    </span>
  );
}
