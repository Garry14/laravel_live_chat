import type { ReactNode } from 'react';
import { ConnectionStatus } from '@/components/chat/ConnectionStatus';
import { TopNav } from '@/components/chat/TopNav';
import { UserMenu } from '@/components/layout/UserMenu';
import { Brand } from '@/components/ui/Brand';
import { AuthGuard } from '@/features/auth/guards';

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <div className="flex h-dvh min-h-[560px] flex-col">
        <header className="flex h-14 shrink-0 items-center gap-6 border-b border-border bg-background px-5">
          <Brand />
          <TopNav />
          <div className="ml-auto flex items-center gap-3.5">
            <ConnectionStatus />
            <UserMenu />
          </div>
        </header>
        {children}
      </div>
    </AuthGuard>
  );
}
