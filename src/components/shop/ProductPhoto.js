'use client';

import Image from 'next/image';
import { discountPercent } from '@/lib/products';
import { useT } from '@/components/LangProvider';

/** Product photo: shots on white blend into a soft sea-coloured backdrop, other photos fill the frame. */
export default function ProductPhoto({ product, sizes, priority = false, className = '' }) {
  const t = useT();
  const discount = discountPercent(product);
  return (
    <div className={`relative isolate overflow-hidden bg-linear-to-br from-[#eef6f6] via-[#dcecee] to-[#c3dde1] ${className}`}>
      <Image
        src={product.image}
        alt={`${product.brand} ${t(product.name)}`.trim()}
        fill
        sizes={sizes}
        priority={priority}
        className={`transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none ${
          product.imageCutout ? 'object-contain p-[7%] mix-blend-multiply' : 'object-cover'
        }`}
      />
      {product.price === 0 ? null : !product.available ? (
        <span className="absolute left-4 top-4 rounded-full bg-foreground px-3 py-1 text-sm font-bold text-background">{t('Дууссан')}</span>
      ) : (
        discount > 0 && (
          <span className="absolute left-4 top-4 rounded-full bg-primary px-3 py-1 text-sm font-bold tabular-nums text-primary-foreground">
            −{discount}%
          </span>
        )
      )}
    </div>
  );
}
