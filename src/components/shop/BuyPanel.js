'use client';

import { useEffect, useRef, useState } from 'react';
import AddToCart from '@/components/shop/AddToCart';
import Checkout from '@/components/shop/Checkout';
import Quantity from '@/components/shop/Quantity';
import { salonInfo } from '@/lib/data';
import { CART_ON } from '@/lib/features';
import { formatMoney } from '@/lib/formatters';
import { MAX_PRODUCT_QUANTITY } from '@/lib/products';
import { useT } from '@/components/LangProvider';

/** Quantity → into the cart, or "buy", which opens the form in place. */
export default function BuyPanel({ product, settings }) {
  const t = useT();
  const [quantity, setQuantity] = useState(1);
  const [ordering, setOrdering] = useState(false);
  const formRef = useRef(null);

  useEffect(() => {
    if (ordering) formRef.current?.scrollIntoView({ block: 'nearest' });
  }, [ordering]);

  if (!product.price) {
    return (
      <a href={`tel:${salonInfo.details.bookingPhone}`} className="mt-6 inline-flex min-h-13 items-center justify-center rounded-full bg-primary px-8 py-2 text-center text-base font-bold text-primary-foreground hover:bg-primary/90">
        {t('Үнэ лавлах: {0}', salonInfo.details.bookingPhone)}
      </a>
    );
  }

  if (!product.available) {
    return (
      <p className="mt-6 rounded-2xl bg-muted p-5 font-medium">{t('Одоогоор дууссан байна. Хэзээ ирэхийг')}{' '}
        <a href={`tel:${salonInfo.details.bookingPhone}`} className="font-bold text-primary underline underline-offset-4">
          {salonInfo.details.bookingPhone}
        </a>{' '}{t('дугаараас лавлаарай.')}</p>
    );
  }

  return (
    <div id="buy" className="mt-6 scroll-mt-28">
      <div className="flex flex-wrap items-center gap-3">
        <Quantity value={quantity} max={Math.min(MAX_PRODUCT_QUANTITY, product.available)} onChange={setQuantity} />
        {ordering ? (
          <p className="text-lg font-bold tabular-nums">{t('Нийт')}{' '}{formatMoney(product.price * quantity)}</p>
        ) : (
          <>
            {CART_ON && <AddToCart key={quantity} product={product} quantity={quantity} className="min-w-52 flex-1" />}
            <button
              type="button"
              onClick={() => setOrdering(true)}
              className={`h-13 cursor-pointer ${CART_ON ? 'w-full' : 'min-w-44 flex-1'} rounded-full bg-primary px-5 text-base font-bold text-primary-foreground hover:bg-primary/90`}
            >{t('Худалдан авах')}</button>
          </>
        )}
      </div>

      {ordering && (
        <div ref={formRef} className="mt-6 scroll-mt-28 scroll-mb-6 rounded-3xl bg-muted p-5 sm:p-7">
          <Checkout items={[{ productId: product.id, quantity }]} subtotal={product.price * quantity} settings={settings} />
        </div>
      )}
    </div>
  );
}
