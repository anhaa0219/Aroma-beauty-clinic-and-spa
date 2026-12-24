'use client';

import { useState } from 'react';
import DetailsStep from '@/components/booking/DetailsStep';
import GiftCard from '@/components/gift/GiftCard';
import { formatMoney } from '@/lib/formatters';
import { GIFT_AMOUNTS, GIFT_ITEM_ID, GIFT_MAX, GIFT_MIN, isGiftAmount } from '@/lib/gift';
import { useT } from '@/components/LangProvider';

const input = (invalid) => `w-full rounded-xl border bg-card px-4 text-base outline-none focus:ring-2 focus:ring-primary/40 ${invalid ? 'border-rose-500' : 'border-border'}`;

export default function GiftForm() {
  const t = useT();
  const [amount, setAmount] = useState(GIFT_AMOUNTS[1]);
  const [other, setOther] = useState(null); // text of the "other amount" box; null = one of the buttons
  const [to, setTo] = useState('');
  const [message, setMessage] = useState('');
  const value = other === null ? amount : Number(other.replace(/\D/g, ''));
  const badAmount = !isGiftAmount(value);
  const badTo = !to.trim();

  const choice = (selected) => `h-13 cursor-pointer rounded-xl border text-base font-bold tabular-nums ${selected ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card hover:border-primary'}`;

  return (
    <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
      <GiftCard t={t} amount={value} to={to || t('Хайртай хүндээ')} message={message} className="lg:sticky lg:top-28" />
      <DetailsStep
        order={{ totalPrice: badAmount ? 0 : value }}
        items={[{ productId: GIFT_ITEM_ID, quantity: 1 }]}
        endpoint="/api/shop/gift"
        payPath="/shop/pay"
        emailRequired
        emailHint={t('Картын код, и-баримт энэ хаягаар очно.')}
        note={t('Төлбөр QPay-ээр аюулгүй дамжина.')}
        extra={{ gift: { amount: value, to: to.trim(), message: message.trim() } }}
        extraError={badAmount ? 'gift-other' : badTo ? 'gift-to' : null}
        fieldsFirst
      >
        {(tried) => (
          <>
            <fieldset>
              <legend className="mb-1.5 text-sm font-bold">{t('Картын дүн')}</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {GIFT_AMOUNTS.map((a) => (
                  <button key={a} type="button" aria-pressed={other === null && amount === a} onClick={() => { setAmount(a); setOther(null); }} className={choice(other === null && amount === a)}>{formatMoney(a)}</button>
                ))}
              </div>
              <label htmlFor="gift-other" className="mt-3 mb-1.5 block text-sm text-muted-foreground">{t('Эсвэл өөр дүн')}</label>
              <input
                id="gift-other"
                inputMode="numeric"
                placeholder="150,000"
                value={other === null ? '' : Number(other.replace(/\D/g, '')).toLocaleString().replace(/^0$/, '')}
                onChange={(e) => setOther(e.target.value.replace(/\D/g, '').slice(0, 8) || null)}
                aria-invalid={badAmount}
                className={`${input(badAmount)} h-12`}
              />
              {badAmount && <p className="mt-1.5 text-sm text-rose-600">{t('{0}–{1}, мянгатаар бичнэ үү', formatMoney(GIFT_MIN), formatMoney(GIFT_MAX))}</p>}
            </fieldset>
            <div>
              <label htmlFor="gift-to" className="mb-1.5 block text-sm font-bold">{t('Хэнд бэлэглэх вэ?')}</label>
              <input id="gift-to" maxLength={60} autoComplete="off" value={to} onChange={(e) => setTo(e.target.value)} aria-invalid={tried && badTo} className={`${input(tried && badTo)} h-12`} />
              {tried && badTo && <p className="mt-1.5 text-sm text-rose-600">{t('Хэнд бэлэглэхээ бичнэ үү')}</p>}
            </div>
            <div>
              <label htmlFor="gift-message" className="mb-1.5 block text-sm font-bold">{t('Мэндчилгээ')}{' '}<span className="font-normal text-muted-foreground">{t('(заавал биш)')}</span></label>
              <textarea id="gift-message" rows={2} maxLength={120} value={message} onChange={(e) => setMessage(e.target.value)} className={`${input(false)} py-3`} />
            </div>
          </>
        )}
      </DetailsStep>
    </div>
  );
}
