'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, ShieldCheck } from 'lucide-react';
import EbarimtPicker from '@/components/booking/EbarimtPicker';
import useCustomer from '@/hooks/useCustomer';
import { formatMoney } from '@/lib/formatters';
import { formatPhone, normalizeEmail, normalizePhone } from '@/lib/loyalty';
import { PAYMENT_HOLD_MINUTES } from '@/lib/schedule';
import { useT } from '@/components/LangProvider';

// Name/phone/email of the last booking made on this device, to prefill the next one
const REMEMBER_KEY = 'aroma:customer';
function readRemembered() {
  try {
    return JSON.parse(localStorage.getItem(REMEMBER_KEY)) || {};
  } catch {
    return {};
  }
}

const inputClass = (invalid) =>
  `w-full h-12 rounded-xl border bg-card px-4 text-base outline-none focus:ring-2 focus:ring-primary/40 ${
    invalid ? 'border-rose-500' : 'border-border'
  }`;

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-bold mb-1.5">{label}</label>
      {children}
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm text-rose-600">{error}</p>}
    </div>
  );
}

/**
 * Name + phone (email optional) → creates the order and moves on to QPay.
 * Used for bookings; the shop passes its own endpoint, payPath and note.
 */
export default function DetailsStep({
  order,
  items,
  date,
  time,
  onSlotTaken,
  endpoint = '/api/bookings',
  payPath = '/booking/pay',
  emailRequired = false,
  extra, // more fields for the request body
  extraError, // element id of an invalid field among the children
  children, // (tried) => more form fields
  emailHint,
  note,
  fieldsFirst = false, // the children come before the contact details
}) {
  const t = useT();
  const router = useRouter();
  const customer = useCustomer();
  const user = customer.status === 'customer' ? customer.user : null;

  const [remembered] = useState(readRemembered);
  const [nameInput, setNameInput] = useState(null);
  const [phoneInput, setPhoneInput] = useState(null);
  const [emailInput, setEmailInput] = useState(null);
  const [companyReceipt, setCompanyReceipt] = useState(false);
  // { type: 'CITIZEN' } | { type: 'COMPANY', register } | null (register incomplete)
  const [ebarimt, setEbarimt] = useState({ type: 'CITIZEN' });
  const [tried, setTried] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const name = nameInput ?? (user?.name || remembered.name || '');
  const phoneText = user?.phone || (phoneInput ?? (remembered.phone || ''));
  const emailText = user?.email || (emailInput ?? (remembered.email || ''));
  const phone = normalizePhone(phoneText);
  const email = normalizeEmail(emailText);

  const errors = {
    name: !name.trim() && t('Нэрээ бичнэ үү'),
    phone: !phone && t('8 оронтой утасны дугаараа бичнэ үү'),
    email:
      !email &&
      (emailRequired
        ? t('Имэйл хаягаа зөв бичнэ үү')
        : !!emailText.trim() && t('Имэйл хаяг буруу байна. Засах эсвэл хоосон үлдээнэ үү')),
    ebarimt: !ebarimt && t('Байгууллагын 7 оронтой регистрээ оруулна уу'),
  };
  const shown = tried ? errors : {};

  const submit = async (e) => {
    e.preventDefault();
    setTried(true);
    setError('');
    const firstInvalid = Object.keys(errors).find((k) => errors[k]);
    if (firstInvalid || extraError) {
      document.getElementById(firstInvalid ? `booking-${firstInvalid}` : extraError)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      // Names, prices and durations are resolved on the server
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: name.trim(),
          customerPhone: phone,
          customerEmail: email || undefined,
          items,
          date,
          time,
          ebarimt,
          ...extra,
        }),
      });
      const data = await res.json();

      if (res.status === 409 && onSlotTaken) {
        onSlotTaken();
        return;
      }
      if (!data.success) {
        setError(res.status < 500 && data.error ? t(data.error) : t('Захиалга үүсгэж чадсангүй. Дахин оролдоно уу.'));
        setSubmitting(false);
        return;
      }

      const { orderId } = data.data;
      try {
        // Guests aren't logged in: this token is how their browser proves the order is theirs
        sessionStorage.setItem(`aroma:booking:${orderId}`, JSON.stringify(data.data));
        sessionStorage.setItem(`aroma:pay:${orderId}`, data.payToken);
      } catch {
        setError(t('Таны хөтөч мэдээлэл хадгалахыг хориглосон байна. Энгийн цонхоор дахин оролдоно уу.'));
        setSubmitting(false);
        return;
      }
      try {
        localStorage.setItem(REMEMBER_KEY, JSON.stringify({ name: name.trim(), phone, email: email || '' }));
      } catch {
        /* only a convenience */
      }
      router.push(`${payPath}?orderId=${encodeURIComponent(orderId)}`);
    } catch {
      setError(t('Сүлжээний алдаа. Дахин оролдоно уу.'));
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {fieldsFirst && children?.(tried)}
      <Field id="booking-name" label={fieldsFirst ? t('Таны нэр') : t('Нэр')} error={shown.name}>
        <input
          id="booking-name"
          autoComplete="name"
          value={name}
          onChange={(e) => setNameInput(e.target.value)}
          aria-invalid={!!shown.name}
          className={inputClass(shown.name)}
        />
      </Field>

      <Field id="booking-phone" label={t('Утасны дугаар')} error={shown.phone}>
        <input
          id="booking-phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="9911 2233"
          value={user?.phone ? formatPhone(user.phone) : phoneText}
          readOnly={!!user?.phone}
          onChange={(e) => setPhoneInput(e.target.value)}
          aria-invalid={!!shown.phone}
          className={`${inputClass(shown.phone)} read-only:bg-muted`}
        />
      </Field>

      <Field
        id="booking-email"
        label={emailRequired ? t('Имэйл') : <>{t('Имэйл')}{' '}<span className="font-normal text-muted-foreground">{t('(заавал биш)')}</span></>}
        error={shown.email}
      >
        <input
          id="booking-email"
          type="email"
          autoComplete="email"
          placeholder="name@gmail.com"
          value={emailText}
          readOnly={!!user}
          onChange={(e) => setEmailInput(e.target.value)}
          aria-invalid={!!shown.email}
          className={`${inputClass(shown.email)} read-only:bg-muted`}
        />
        {!user && (
          <p className="mt-1.5 text-sm text-muted-foreground">
            {emailHint || t('Баталгаажуулалт авах, Loyalty эрх хуримтлуулахыг хүсвэл бичээрэй.')}
          </p>
        )}
      </Field>

      {!fieldsFirst && children?.(tried)}

      {companyReceipt ? (
        <div id="booking-ebarimt" tabIndex={-1} className="outline-none">
          <EbarimtPicker onChange={setEbarimt} />
          {shown.ebarimt && <p className="mt-1.5 text-sm text-rose-600">{shown.ebarimt}</p>}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">{t('И-баримт:')}{' '}<b className="text-foreground">{t('Хувь хүн')}</b> ·{' '}
          <button type="button" onClick={() => setCompanyReceipt(true)} className="min-h-10 font-semibold text-primary cursor-pointer">{t('Байгууллагаар авах')}</button>
        </p>
      )}

      {error && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>}

      <div>
        <button
          type="submit"
          disabled={submitting}
          className="w-full h-14 rounded-2xl bg-primary text-primary-foreground text-lg font-bold inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
        >
          {submitting ? (
            <><Loader2 className="w-5 h-5 animate-spin" />{' '}{t('Түр хүлээнэ үү...')}</>
          ) : (
            <>{formatMoney(order.totalPrice)}{' '}{t('· QPay-ээр төлөх')}</>
          )}
        </button>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-sm text-muted-foreground">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
          {note || t('Төлбөр төлөх {0} минутын турш таны цагийг барина.', PAYMENT_HOLD_MINUTES)}
        </p>
        {!note && <p className="mt-1 text-center text-sm text-muted-foreground">{t('Цагаасаа 24 цагийн өмнө цуцалбал төлбөрийг бүтэн буцаана.')}</p>}
      </div>
    </form>
  );
}
