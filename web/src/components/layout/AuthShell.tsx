import type { ReactNode } from 'react';
import { Check, Users, Zap } from 'lucide-react';
import { Brand } from '@/components/ui/Brand';
import { Icon } from '@/components/ui/Icon';

const FEATURES = [
  { icon: Zap, text: 'Pesan masuk realtime di semua perangkat Anda.' },
  { icon: Users, text: 'Chat personal, grup, dan room customer support.' },
  { icon: Check, text: 'Tanda sudah dibaca dan lampiran file.' },
];

/** Tata letak halaman Masuk/Daftar: panel brand di kiri, form di kanan. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-wrap">
      <section className="flex flex-[1_1_420px] flex-col justify-between gap-12 bg-primary p-8 text-primary-foreground sm:p-14">
        <Brand variant="inverse" />

        <div className="flex max-w-[460px] flex-col gap-7">
          <p className="font-display text-[30px] leading-[1.12] font-semibold sm:text-[40px]">
            Ngobrol dengan tim dan pelanggan, langsung saat itu juga.
          </p>
          <ul className="flex flex-col gap-4 text-[15px] leading-[1.45]">
            {FEATURES.map((f) => (
              <li key={f.text} className="flex gap-3">
                <Icon icon={f.icon} size="lg" className="mt-px text-primary-ink-soft" />
                <span>{f.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <span className="text-xs text-primary-ink-soft">© 2026 Live Chat</span>
      </section>

      <main className="flex flex-[1_1_480px] items-center justify-center px-8 py-14">{children}</main>
    </div>
  );
}
