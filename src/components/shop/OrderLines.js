'use client';

import Image from 'next/image';
import { Truck } from 'lucide-react';
import { formatMoney } from '@/lib/formatters';
import { useT } from '@/components/LangProvider';

export default function OrderLines({ items, delivery }) {
  const t = useT();
  return (
    <ul className="space-y-4">
      {items.map((l) => {
        return (
          <li key={l.productId} className="flex items-center gap-4">
            <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#dcecee]">
              {l.image && <Image src={l.image} alt="" fill sizes="64px" className="object-contain mix-blend-multiply" />}
            </span>
            <span className="min-w-0 flex-1 font-semibold leading-snug">
              {t(l.name)}
              <span className="mt-1 block text-sm font-normal text-muted-foreground tabular-nums">
                {l.quantity}{' '}{t('ширхэг ·')}{' '}{formatMoney(l.price)}
              </span>
            </span>
          </li>
        );
      })}
      {delivery && (
        <li className="flex gap-4 text-sm">
          <Truck className="h-5 w-16 shrink-0 text-primary" />
          <span className="min-w-0 flex-1">
            <b className="block">{t('Хүргэлт')}{delivery.fee ? ` · ${formatMoney(delivery.fee)}` : t(' · үнэгүй')}</b>
            <span className="break-words text-muted-foreground">{delivery.address}</span>
          </span>
        </li>
      )}
    </ul>
  );
}
