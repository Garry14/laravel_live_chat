'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Label } from '@/components/ui/Label';
import { TextField } from '@/components/ui/TextField';
import { TextLink } from '@/components/ui/TextLink';
import { apiFetch, ensureCsrf } from '@/lib/api/client';

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get('email') ?? '');
    const password = String(form.get('password') ?? '');

    if (!email.includes('@') || password.length < 8) {
      setError('Email atau password salah.');
      return;
    }

    setPending(true);
    setError(undefined);
    try {
      await ensureCsrf();
      await apiFetch('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, remember: form.get('remember') === 'on' }),
      });
      router.replace('/chat');
    } catch {
      setError('Email atau password salah.');
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="flex w-full max-w-[400px] flex-col gap-[18px] rounded-2xl border border-border bg-background p-9"
    >
      <div className="flex flex-col gap-1.5">
        <h1 className="font-display text-[26px] font-semibold">Masuk</h1>
        <p className="text-muted-foreground">Gunakan email dan password akun Anda.</p>
      </div>

      <TextField
        id="email"
        name="email"
        type="email"
        label="Email"
        autoComplete="email"
        placeholder="nama@contoh.com"
        required
        aria-invalid={error ? true : undefined}
      />

      <TextField
        id="password"
        name="password"
        type="password"
        label="Password"
        autoComplete="current-password"
        placeholder="Minimal 8 karakter"
        minLength={8}
        required
        error={error}
        labelAction={
          <TextLink href="/forgot-password" className="text-[13px]">
            Lupa password?
          </TextLink>
        }
      />

      <Label className="font-normal text-foreground-2">
        <Checkbox name="remember" />
        Ingat saya
      </Label>

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? 'Memproses…' : 'Masuk'}
      </Button>

      <p className="text-center text-muted-foreground">
        Belum punya akun?{' '}
        <TextLink href="/register" weight="strong">
          Daftar
        </TextLink>
      </p>
    </form>
  );
}
