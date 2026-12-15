import { TextLink } from '@/components/ui/TextLink';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-8 text-center">
      <p className="font-display text-[40px] font-semibold text-primary">404</p>
      <p className="text-muted-foreground">Halaman tidak ditemukan.</p>
      <TextLink href="/" weight="strong">
        Kembali ke beranda
      </TextLink>
    </main>
  );
}
