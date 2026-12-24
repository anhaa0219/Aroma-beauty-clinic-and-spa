'use client';

import { useT } from '@/components/LangProvider';
import { formatMoney } from '@/lib/formatters';

export default function Price({ product, large = false }) {
  const t = useT();
  return (
    <p className="flex flex-wrap items-baseline gap-x-3 tabular-nums">
      <span className={`font-extrabold tracking-tight text-primary ${!product.price ? (large ? 'text-2xl' : 'text-lg') : large ? 'text-4xl' : 'text-xl'}`}>
        {product.price ? formatMoney(product.price) : t('Үнэ лавлах')}
      </span>
      {product.oldPrice > product.price && (
        <s className={`text-muted-foreground ${large ? 'text-lg' : 'text-sm'}`}>{formatMoney(product.oldPrice)}</s>
      )}
    </p>
  );
}
