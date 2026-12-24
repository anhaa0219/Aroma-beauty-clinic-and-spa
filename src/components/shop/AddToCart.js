'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, Plus, ShoppingBag } from 'lucide-react';
import { addToCart } from '@/lib/cart';
import { useT } from '@/components/LangProvider';

/** Puts a product in the cart; afterwards it leads there. round = only an icon, on the photo of a card. */
export default function AddToCart({ product, quantity = 1, round = false, className = '' }) {
  const t = useT();
  const [added, setAdded] = useState(false);
  const add = () => {
    addToCart(product.id, quantity, product.available);
    setAdded(true);
    if (round) setTimeout(() => setAdded(false), 1800);
  };
  const focus = 'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary';

  if (round) {
    return (
      <button type="button" onClick={add} aria-label={t('{0}: сагсанд нэмэх', t(product.name))} className={`inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full shadow-md transition-colors ${added ? 'bg-violet text-white' : 'bg-white text-primary hover:bg-primary hover:text-primary-foreground'} ${focus} ${className}`}>
        {added ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
        <span role="status" className="sr-only">{added && t('Сагсанд нэмлээ')}</span>
      </button>
    );
  }
  const button = `inline-flex h-13 cursor-pointer items-center justify-center gap-2 rounded-full border px-5 text-base font-bold ${focus} ${className}`;
  return added ? (
    <Link href="/cart" className={`${button} border-violet bg-lilac text-violet`}><Check className="h-5 w-5" /> {t('Нэмлээ. Сагс үзэх')}</Link>
  ) : (
    <button type="button" onClick={add} className={`${button} border-primary bg-white text-primary hover:bg-primary/5`}><ShoppingBag className="h-5 w-5" /> {t('Сагсанд нэмэх')}</button>
  );
}
