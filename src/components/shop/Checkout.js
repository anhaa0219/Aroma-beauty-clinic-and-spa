'use client';

import { useState } from 'react';
import { Store, Truck } from 'lucide-react';
import DetailsStep from '@/components/booking/DetailsStep';
import { salonInfo } from '@/lib/data';
import { formatMoney } from '@/lib/formatters';
import { deliveryFeeFor } from '@/lib/products';
import { useT } from '@/components/LangProvider';

const MIN_ADDRESS = 10; // same rule as the server

/** Contact details, pickup or delivery → QPay. items: [{ productId, quantity }], subtotal without delivery */
export default function Checkout({ items, subtotal, settings }) {
  const t = useT();
  const [deliver, setDeliver] = useState(false);
  const [address, setAddress] = useState('');
  const fee = deliveryFeeFor(settings, subtotal);
  const total = subtotal + (deliver ? fee : 0);
  const addressMissing = deliver && address.trim().length < MIN_ADDRESS;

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
    <DetailsStep
      order={{ totalPrice: total }}
      items={items}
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
            {settings.deliveryEnabled && receiveOption(true, Truck, t('Хүргэлтээр авах'), fee ? `+${formatMoney(fee)}` : t('Үнэгүй'))}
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
  );
}
