'use client';

import Stars from '@/components/reviews/Stars';
import { useT } from '@/components/LangProvider';

/** "★★★★★ 4.8 (12)" under a product or treatment name; nothing until there is a review. */
export default function RatingLine({ rating, className = '' }) {
  const t = useT();
  if (!rating?.count) return null;
  const average = rating.average.toFixed(1);
  return (
    <span className={`relative flex items-center gap-1.5 text-sm tabular-nums ${className}`}>
      <Stars value={rating.average} />
      <span className="sr-only">{t('{0} од, {1} сэтгэгдэл', average, rating.count)}</span>
      <span aria-hidden><b>{average}</b> <span className="text-muted-foreground">({rating.count})</span></span>
    </span>
  );
}
