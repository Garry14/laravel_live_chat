'use client';

import { Tabs, TabsList, TabsTrigger } from '@/components/ui/Tabs';

export type FilterOption<T extends string> = { value: T; label: string };

type FilterTabsProps<T extends string> = {
  options: FilterOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label?: string;
  className?: string;
};

/** Filter Semua/Personal/Grup/Support, dibangun dari Tabs shadcn varian "pill". */
export function FilterTabs<T extends string>({
  options,
  value,
  onChange,
  label = 'Filter percakapan',
  className,
}: FilterTabsProps<T>) {
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as T)} className={className}>
      <TabsList variant="pill" aria-label={label}>
        {options.map((opt) => (
          <TabsTrigger key={opt.value} value={opt.value}>
            {opt.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
