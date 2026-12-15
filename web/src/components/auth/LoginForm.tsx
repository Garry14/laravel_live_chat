'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Label } from '@/components/ui/Label';
import { TextField } from '@/components/ui/TextField';
import { TextLink } from '@/components/ui/TextLink';
import { useLogin } from '@/features/auth/hooks';
import { HOME_PATH } from '@/features/auth/guards';
import { loginSchema, type LoginValues } from '@/features/auth/schemas';
import { ApiError } from '@/lib/api/client';

export function LoginForm() {
  const router = useRouter();
  const login = useLogin();
  const [formError, setFormError] = useState<string>();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', remember: true },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(undefined);
    try {
      await login.mutateAsync(values);
      router.replace(HOME_PATH);
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) {
        const msg = err.firstFieldError('email');
        setFormError(msg === 'Akun ini tidak aktif.' ? msg : 'Email atau password salah.');
      } else {
        setFormError(err instanceof Error ? err.message : 'Gagal masuk. Coba lagi.');
      }
    }
  });

  const pending = isSubmitting || login.isPending;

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
        type="email"
        label="Email"
        autoComplete="email"
        placeholder="nama@contoh.com"
        error={errors.email?.message}
        aria-invalid={errors.email || formError ? true : undefined}
        {...register('email')}
      />

      <TextField
        id="password"
        type="password"
        label="Password"
        autoComplete="current-password"
        placeholder="Minimal 8 karakter"
        error={errors.password?.message ?? formError}
        labelAction={
          <TextLink href="/forgot-password" className="text-[13px]">
            Lupa password?
          </TextLink>
        }
        {...register('password')}
      />

      <Controller
        control={control}
        name="remember"
        render={({ field }) => (
          <Label className="font-normal text-foreground-2">
            <Checkbox
              name={field.name}
              checked={field.value}
              onCheckedChange={(v) => field.onChange(v === true)}
              inputRef={field.ref}
            />
            Ingat saya
          </Label>
        )}
      />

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
