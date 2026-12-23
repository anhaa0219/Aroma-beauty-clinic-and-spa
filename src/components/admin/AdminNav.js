'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [
  { path: '/admin', label: 'Цаг захиалга' },
  { path: '/admin/services', label: 'Үйлчилгээ' },
  { path: '/admin/orders', label: 'Барааны захиалга' },
  { path: '/admin/products', label: 'Бараа' },
];

export default function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Админ цэс" className="-mx-4 flex gap-1 overflow-x-auto border-b border-border px-4">
      {TABS.map((t) => (
        <Link
          key={t.path}
          href={t.path}
          aria-current={pathname === t.path ? 'page' : undefined}
          className={`flex min-h-11 shrink-0 items-center border-b-2 px-3 text-sm font-bold ${
            pathname === t.path ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
