import type { Metadata } from 'next';
import { TextLink } from '@/components/ui/TextLink';

export const metadata: Metadata = { title: 'Lupa password — Live Chat' };

/* API v1 belum punya endpoint reset password. Halaman ini memberi arahan sementara. */
export default function ForgotPasswordPage() {
  return (
    <div className="flex w-full max-w-[400px] flex-col gap-[18px] rounded-2xl border border-border bg-background p-9">
      <div className="flex flex-col gap-1.5">
        <h1 className="font-display text-[26px] font-semibold">Lupa password</h1>
        <p className="text-muted-foreground">
          Reset password lewat email belum tersedia. Hubungi admin aplikasi untuk mengatur ulang password Anda.
        </p>
      </div>
      <TextLink href="/login" weight="strong">
        Kembali ke halaman Masuk
      </TextLink>
    </div>
  );
}
