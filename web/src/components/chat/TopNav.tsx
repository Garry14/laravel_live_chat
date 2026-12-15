'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

export type NavItem = { href: string; label: string };

const DEFAULT_ITEMS: NavItem[] = [
  { href: '/chat', label: 'Chat' },
  { href: '/support', label: 'Support' },
];

export function TopNav({ items = DEFAULT_ITEMS }: { items?: NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Navigasi utama" className="hidden gap-1 sm:flex">
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'rounded-lg px-3 py-2 transition-colors',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
              active ? 'bg-accent font-semibold text-accent-foreground' : 'text-muted-foreground hover:bg-muted',
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
