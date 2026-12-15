'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/TextField';
import { TextLink } from '@/components/ui/TextLink';
import { HOME_PATH } from '@/features/auth/guards';
import { useRegister } from '@/features/auth/hooks';
import { registerSchema, type RegisterValues } from '@/features/auth/schemas';
import { ApiError } from '@/lib/api/client';

const FIELDS = ['name', 'email', 'password', 'password_confirmation'] as const;

export function RegisterForm() {
  const router = useRouter();
  const registerUser = useRegister();
  const [formError, setFormError] = useState<string>();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', password_confirmation: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(undefined);
    try {
      await registerUser.mutateAsync(values);
      router.replace(HOME_PATH);
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) {
        // Tampilkan error validasi Laravel di field masing-masing.
        let mapped = false;
        for (const f of FIELDS) {
          const msg = err.firstFieldError(f);
          if (msg) {
            setError(f, { message: msg });
            mapped = true;
          }
        }
        if (!mapped) setFormError(err.message);
      } else {
        setFormError(err instanceof Error ? err.message : 'Gagal mendaftar. Coba lagi.');
      }
    }
  });

  const pending = isSubmitting || registerUser.isPending;

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="flex w-full max-w-[400px] flex-col gap-[18px] rounded-2xl border border-border bg-background p-9"
    >
      <div className="flex flex-col gap-1.5">
        <h1 className="font-display text-[26px] font-semibold">Daftar</h1>
        <p className="text-muted-foreground">Buat akun baru untuk mulai mengobrol.</p>
      </div>

      <TextField
        id="name"
        label="Nama"
        autoComplete="name"
        placeholder="Nama lengkap"
        error={errors.name?.message}
        {...register('name')}
      />
      <TextField
        id="email"
        type="email"
        label="Email"
        autoComplete="email"
        placeholder="nama@contoh.com"
        error={errors.email?.message}
        {...register('email')}
      />
      <TextField
        id="password"
        type="password"
        label="Password"
        autoComplete="new-password"
        placeholder="Minimal 8 karakter, huruf dan angka"
        error={errors.password?.message}
        {...register('password')}
      />
      <TextField
        id="password_confirmation"
        type="password"
        label="Ulangi password"
        autoComplete="new-password"
        error={errors.password_confirmation?.message}
        {...register('password_confirmation')}
      />

      {formError && (
        <p role="alert" className="rounded-lg bg-destructive-soft px-3 py-2 text-[13px] text-destructive">
          {formError}
        </p>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? 'Memproses…' : 'Daftar'}
      </Button>

      <p className="text-center text-muted-foreground">
        Sudah punya akun?{' '}
        <TextLink href="/login" weight="strong">
          Masuk
        </TextLink>
      </p>
    </form>
  );
}
