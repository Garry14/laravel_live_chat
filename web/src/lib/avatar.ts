/** Palet avatar & nama pengirim. Kelas ditulis lengkap supaya terdeteksi Tailwind. */
export const avatarBg = {
  1: 'bg-avatar-1',
  2: 'bg-avatar-2',
  3: 'bg-avatar-3',
  4: 'bg-avatar-4',
  5: 'bg-avatar-5',
  ink: 'bg-foreground',
} as const;

export const avatarText = {
  1: 'text-avatar-1',
  2: 'text-avatar-2',
  3: 'text-avatar-3',
  4: 'text-avatar-4',
  5: 'text-avatar-5',
  ink: 'text-foreground-2',
} as const;

export type AvatarColor = keyof typeof avatarBg;

/** Warna tetap per id (room/user), jadi warna tidak perlu disimpan di database. */
export function avatarColor(id: string): Exclude<AvatarColor, 'ink'> {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return ((hash % 5) + 1) as 1 | 2 | 3 | 4 | 5;
}
