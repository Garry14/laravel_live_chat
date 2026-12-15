import type { ReactNode } from 'react';
import { AuthShell } from '@/components/layout/AuthShell';
import { GuestGuard } from '@/features/auth/guards';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <GuestGuard>
      <AuthShell>{children}</AuthShell>
    </GuestGuard>
  );
}
