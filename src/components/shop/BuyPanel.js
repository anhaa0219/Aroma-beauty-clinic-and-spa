'use client';

import { useEffect, useRef, useState } from 'react';
import { Minus, Plus, Store, Truck } from 'lucide-react';
import DetailsStep from '@/components/booking/DetailsStep';
import { salonInfo } from '@/lib/data';
import { formatMoney } from '@/lib/formatters';
import { MAX_PRODUCT_QUANTITY } from '@/lib/products';
import { useT } from '@/components/LangProvider';

const MIN_ADDRESS = 10; // same rule as the server

/** Quantity → "buy" opens the form in place: contact details, pickup or delivery → QPay. */
export default function BuyPanel({ product, settings }) {
  const t = useT();
  const [quantity, setQuantity] = useState(1);
  const [ordering, setOrdering] = useState(false);
  const [deliver, setDeliver] = useState(false);
  const [address, setAddress] = useState('');
  const formRef = useRef(null);
  const max = Math.min(MAX_PRODUCT_QUANTITY, product.available);
  const total = product.price * quantity + (deliver ? settings.deliveryFee : 0);
  const addressMissing = deliver && address.trim().length < MIN_ADDRESS;

  useEffect(() => {
    if (ordering) formRef.current?.scrollIntoView({ block: 'nearest' });
  }, [ordering]);

  if (!product.available) {
    return (
      <p className="mt-6 rounded-2xl bg-muted p-5 font-medium">{t('Одоогоор дууссан байна. Хэзээ ирэхийг')}{' '}
        <a href={`tel:${salonInfo.details.bookingPhone}`} className="font-bold text-primary underline underline-offset-4">
          {salonInfo.details.bookingPhone}
        </a>{' '}{t('дугаараас лавлаарай.')}</p>
    );
  }

  const stepClass =
    'flex h-12 w-12 items-center justify-center rounded-full text-primary hover:bg-primary/10 disabled:text-muted-foreground/50 disabled:hover:bg-transparent cursor-pointer disabled:cursor-default';

  const receiveOption = (value, Icon, title, detail) => (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-xl border bg-card p-4 has-focus-visible:ring-2 has-focus-visible:ring-primary/40 ${
        deliver === value ? 'border-primary ring-1 ring-primary' : 'border-border'
      }`}
    >
      <input type="radio" name="receive" checked={deliver === value} onChange={() => setDeliver(value)} className="sr-only" />
      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
      <span className="min-w-0">
        <b className="block leading-snug">{title}</b>
        <span className="text-sm text-muted-foreground">{detail}</span>
      </span>
    </label>
  );

  return (
    <div className="mt-6">
      <div className="flex items-center gap-3">
        <div className="flex shrink-0 items-center rounded-full border border-border p-0.5" role="group" aria-label={t('Тоо ширхэг')}>
          <button type="button" aria-label={t('Хасах')} disabled={quantity <= 1} onClick={() => setQuantity(quantity - 1)} className={stepClass}>
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-7 text-center text-lg font-bold tabular-nums" aria-live="polite">{quantity}</span>
          <button type="button" aria-label={t('Нэмэх')} disabled={quantity >= max} onClick={() => setQuantity(quantity + 1)} className={stepClass}>
            <Plus className="h-4 w-4" />
          </button>
        </div>
        {ordering ? (
          <p className="text-lg font-bold tabular-nums">{t('Нийт')}{' '}{formatMoney(total)}</p>
        ) : (
          <button
            type="button"
            onClick={() => setOrdering(true)}
            className="h-13 min-w-0 flex-1 rounded-full bg-primary px-5 font-bold text-primary-foreground transition-opacity hover:opacity-90 cursor-pointer"
          >{t('Худалдан авах')}</button>
        )}
      </div>

      {ordering && (
        <div ref={formRef} className="mt-6 scroll-mt-28 scroll-mb-6 rounded-3xl bg-muted p-5 sm:p-7">
          <DetailsStep
            order={{ totalPrice: total }}
            items={[{ productId: product.id, quantity }]}
            endpoint="/api/shop/orders"
            payPath="/shop/pay"
            emailRequired
            emailHint={t('Захиалгын дугаар, и-баримт энэ хаягаар очно.')}
            note={t('Төлбөр QPay-ээр аюулгүй дамжина.')}
            extra={deliver ? { delivery: { address: address.trim() } } : undefined}
            extraError={addressMissing ? 'shop-address' : null}
          >
            {(tried) => (
              <fieldset>
                <legend className="mb-1.5 text-sm font-bold">{t('Хэрхэн авах вэ?')}</legend>
                <div className="grid gap-3">
                  {receiveOption(false, Store, t('Салон дээрээс авах'), t(salonInfo.details.location))}
                  {settings.deliveryEnabled &&
                    receiveOption(true, Truck, t('Хүргэлтээр авах'), settings.deliveryFee ? `+${formatMoney(settings.deliveryFee)}` : t('Үнэгүй'))}
                </div>
                {deliver && (
                  <div className="mt-4">
                    <label htmlFor="shop-address" className="mb-1.5 block text-sm font-bold">{t('Хүргүүлэх хаяг')}</label>
                    <textarea
                      id="shop-address"
                      rows={3}
                      maxLength={300}
                      autoComplete="street-address"
                      placeholder={t('Дүүрэг, хороо, байр, орц, давхар, тоот')}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      aria-invalid={tried && addressMissing}
                      className={`w-full rounded-xl border bg-card px-4 py-3 text-base outline-none focus:ring-2 focus:ring-primary/40 ${
                        tried && addressMissing ? 'border-rose-500' : 'border-border'
                      }`}
                    />
                    {tried && addressMissing && <p className="mt-1.5 text-sm text-rose-600">{t('Хаягаа дэлгэрэнгүй бичнэ үү')}</p>}
                  </div>
                )}
              </fieldset>
            )}
          </DetailsStep>
        </div>
      )}
    </div>
  );
}
