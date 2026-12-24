import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getT } from '@/lib/getT';
import { getPromoLine } from '@/lib/newsStore';

/** One line above the menu: the current promotion, otherwise gift cards. */
export default async function PromoStrip() {
  const t = await getT();
  const promo = await getPromoLine().catch(() => null);
  return (
    <Link href={promo ? '/#offer' : '/gift'} className="group flex min-h-11 xl:[zoom:0.8] items-center justify-center gap-2 bg-lilac px-4 py-2 text-center text-base leading-snug font-semibold text-foreground hover:text-primary">
      <span className="line-clamp-2 first-letter:uppercase">{promo ? t(promo.title) : t('Хайртай хүндээ амралт бэлэглээрэй: Aroma бэлгийн карт')}</span>
      <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}
