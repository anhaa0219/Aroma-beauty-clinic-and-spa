'use client';

import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { useCart } from '@/lib/cart';
import { useT } from '@/components/LangProvider';

export default function CartLink({ onClick }) {
  const t = useT();
  const count = (useCart() || []).reduce((sum, l) => sum + l.quantity, 0);
  return (
    <Link href="/cart" onClick={onClick} aria-label={count ? t('Сагс, {0} бараа', count) : t('Сагс')} title={t('Сагс')} className="relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-foreground/75 transition-colors hover:bg-primary/5 hover:text-primary">
      <ShoppingBag className="h-5 w-5" />
      {count > 0 && <span className="absolute top-0 right-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-violet px-1 text-xs font-bold text-white tabular-nums">{count}</span>}
    </Link>
  );
}
