import { FileText } from 'lucide-react';
import { Icon } from '@/components/ui/Icon';
import { cn } from '@/lib/utils';
import type { ChatFile } from '@/types/chat';

export function FileCard({ file }: { file: ChatFile }) {
  const box = 'flex min-w-60 items-center gap-2.5 rounded-xl border border-primary-line bg-background px-3 py-2.5';
  const body = (
    <>
      <span className="flex size-9 items-center justify-center rounded-lg bg-accent text-primary">
        <Icon icon={FileText} />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[13px] font-semibold text-foreground">{file.name}</span>
        <span className="block text-xs text-muted-foreground">{file.sizeLabel}</span>
      </span>
    </>
  );

  return file.href ? (
    <a href={file.href} download className={cn(box, 'hover:bg-accent')}>
      {body}
    </a>
  ) : (
    <div className={box}>{body}</div>
  );
}
