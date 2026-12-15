import { z } from 'zod';

const email = z
  .string()
  .trim()
  .min(1, 'Email wajib diisi.')
  .max(255, 'Email terlalu panjang.')
  .pipe(z.email('Format email tidak valid.'));

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password wajib diisi.').max(255),
  remember: z.boolean(),
});
export type LoginValues = z.infer<typeof loginSchema>;

/* Aturan sama dengan StoreUserRequest di API: min 8, ada huruf dan angka. */
export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Nama minimal 2 karakter.').max(100, 'Nama maksimal 100 karakter.'),
    email,
    password: z
      .string()
      .min(8, 'Password minimal 8 karakter.')
      .regex(/[A-Za-z]/, 'Password harus mengandung huruf.')
      .regex(/\d/, 'Password harus mengandung angka.'),
    password_confirmation: z.string().min(1, 'Ulangi password.'),
  })
  .refine((v) => v.password === v.password_confirmation, {
    path: ['password_confirmation'],
    message: 'Konfirmasi password tidak sama.',
  });
export type RegisterValues = z.infer<typeof registerSchema>;
