import { Download, FileText } from 'lucide-react';
import { Icon } from '@/components/ui/Icon';
import { cn } from '@/lib/utils';
import type { ChatFile } from '@/types/chat';

export function FileCard({ file }: { file: ChatFile }) {
  const box = 'flex min-w-60 max-w-full items-center gap-2.5 rounded-xl border border-primary-line bg-background px-3 py-2.5 text-left';
  const body = (
    <>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
        <Icon icon={FileText} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-semibold text-foreground">{file.name}</span>
        <span className="block text-xs text-muted-foreground">{file.sizeLabel}</span>
      </span>
      {(file.href || file.onOpen) && <Icon icon={Download} size="sm" className="text-subtle-foreground" />}
    </>
  );

  if (file.onOpen) {
    return (
      <button
        type="button"
        onClick={file.onOpen}
        className={cn(box, 'hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring')}
        aria-label={`Unduh ${file.name}`}
      >
        {body}
      </button>
    );
  }

  return file.href ? (
    <a href={file.href} download className={cn(box, 'hover:bg-accent')}>
      {body}
    </a>
  ) : (
    <div className={box}>{body}</div>
  );
}
