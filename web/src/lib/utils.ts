import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Helper standar shadcn: gabungkan kelas + selesaikan konflik Tailwind (kelas terakhir menang). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
