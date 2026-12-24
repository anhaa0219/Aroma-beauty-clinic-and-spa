'use client';

import { useState } from 'react';
import { CheckCircle2, Loader2, Star } from 'lucide-react';
import useCustomer from '@/hooks/useCustomer';
import { normalizePhone } from '@/lib/loyalty';
import { useT } from '@/components/LangProvider';

const WORDS = ['Муу', 'Дунд зэрэг', 'Зүгээр', 'Сайн', 'Маш сайн'];
const field = (invalid) => `w-full rounded-xl border bg-card px-4 text-base outline-none focus:ring-2 focus:ring-primary/40 ${invalid ? 'border-rose-500' : 'border-border'}`;

export default function ReviewForm({ kind, id }) {
  const t = useT();
  const customer = useCustomer();
  const user = customer.status === 'customer' ? customer.user : null;
  const [open, setOpen] = useState(false);
  const [stars, setStars] = useState(0);
  const [hover, setHover] = useState(0);
  const [nameInput, setName] = useState(null);
  const [phoneInput, setPhone] = useState(null);
  const [text, setText] = useState('');
  const [tried, setTried] = useState(false);
  const [state, setState] = useState('idle'); // idle | sending | sent
  const [error, setError] = useState('');

  const name = nameInput ?? (user?.name || '');
  const phoneText = phoneInput ?? (user?.phone || '');
  const phone = normalizePhone(phoneText);
  const missing = { stars: !stars, name: !name.trim(), phone: !phone };

  const submit = async (e) => {
    e.preventDefault();
    setTried(true);
    setError('');
    const first = Object.keys(missing).find((k) => missing[k]);
    if (first) {
      document.getElementById(`review-${first}`)?.focus();
      return;
    }
    setState('sending');
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, id, stars, name, phone, text }),
      });
      const data = await res.json();
      if (data.success) return setState('sent');
      setError(t(data.error));
    } catch {
      setError(t('Сүлжээний алдаа. Дахин оролдоно уу.'));
    }
    setState('idle');
  };

  if (state === 'sent') {
    return (
      <p role="status" className="flex items-start gap-3 rounded-3xl bg-lilac-soft p-6 text-lg">
        <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-primary" /> {t('Баярлалаа! Таны сэтгэгдлийг шалгаад удахгүй нийтэлнэ.')}
      </p>
    );
  }
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full border border-primary px-6 text-base font-bold text-primary hover:bg-primary/5">
        <Star className="h-5 w-5" /> {t('Сэтгэгдэл бичих')}
      </button>
    );
  }

  const shown = hover || stars;
  return (
    <form onSubmit={submit} noValidate className="space-y-5 rounded-3xl bg-lilac-soft p-5 sm:p-7">
      <fieldset>
        <legend className="text-base font-bold">{t('Хэдэн од өгөх вэ?')}</legend>
        <div className="mt-1 -ml-1.5 flex flex-wrap items-center" onPointerLeave={() => setHover(0)}>
          {WORDS.map((word, i) => (
            <label key={word} onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(i + 1)} className="cursor-pointer rounded-lg p-1.5 has-focus-visible:ring-2 has-focus-visible:ring-primary">
              <input id={i === 0 ? 'review-stars' : undefined} type="radio" name="review-stars" value={i + 1} checked={stars === i + 1} onChange={() => setStars(i + 1)} className="sr-only" aria-label={`${i + 1}: ${t(word)}`} />
              <Star className={`h-9 w-9 ${i < shown ? 'fill-amber-500 text-amber-500' : 'fill-white text-foreground/30'}`} strokeWidth={1.5} />
            </label>
          ))}
          <span className="ml-3 text-base font-semibold text-muted-foreground">{shown ? t(WORDS[shown - 1]) : ''}</span>
        </div>
        {tried && missing.stars && <p className="mt-1 text-sm text-rose-600">{t('Одоо сонгоно уу')}</p>}
      </fieldset>
      <div>
        <label htmlFor="review-text" className="mb-1.5 block text-sm font-bold">{t('Сэтгэгдэл')}</label>
        <textarea id="review-text" rows={4} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} placeholder={t('Юу таалагдсан, юуг сайжруулах вэ?')} className={`${field(false)} py-3`} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="review-name" className="mb-1.5 block text-sm font-bold">{t('Нэр')}</label>
          <input id="review-name" autoComplete="name" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} aria-invalid={tried && missing.name} className={`${field(tried && missing.name)} h-12`} />
          {tried && missing.name && <p className="mt-1.5 text-sm text-rose-600">{t('Нэрээ бичнэ үү')}</p>}
        </div>
        <div>
          <label htmlFor="review-phone" className="mb-1.5 block text-sm font-bold">{t('Утасны дугаар')}</label>
          <input id="review-phone" type="tel" inputMode="tel" autoComplete="tel" value={phoneText} onChange={(e) => setPhone(e.target.value)} aria-invalid={tried && missing.phone} aria-describedby="review-phone-hint" className={`${field(tried && missing.phone)} h-12`} />
          <p id="review-phone-hint" className={`mt-1.5 text-sm ${tried && missing.phone ? 'text-rose-600' : 'text-muted-foreground'}`}>
            {tried && missing.phone ? t('8 оронтой утасны дугаараа бичнэ үү') : t('Сайтад харагдахгүй.')}
          </p>
        </div>
      </div>
      {error && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-base font-medium text-rose-700">{error}</p>}
      <button type="submit" disabled={state === 'sending'} className="inline-flex h-13 cursor-pointer items-center gap-2 rounded-full bg-primary px-8 text-base font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-60">
        {state === 'sending' && <Loader2 className="h-5 w-5 animate-spin" />} {t('Илгээх')}
      </button>
    </form>
  );
}
