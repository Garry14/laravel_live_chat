import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Input } from './Input';
import { Label } from './Label';

type TextFieldProps = Omit<ComponentProps<'input'>, 'id'> & {
  id: string;
  label: string;
  /** Pesan error di bawah input. Kalau diisi, input ditandai aria-invalid. */
  error?: string;
  /** Elemen di kanan label, mis. link "Lupa password?". */
  labelAction?: ReactNode;
  className?: string;
};

/** Label + Input + pesan error. Aman dipakai dengan react-hook-form (register). */
export function TextField({ id, label, error, labelAction, className, ...inputProps }: TextFieldProps) {
  const errorId = `${id}-error`;
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex items-baseline justify-between">
        <Label htmlFor={id}>{label}</Label>
        {labelAction}
      </div>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...inputProps}
      />
      {error && (
        <span id={errorId} className="text-xs text-destructive">
          {error}
        </span>
      )}
    </div>
  );
}
