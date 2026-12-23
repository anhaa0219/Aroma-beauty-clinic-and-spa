'use client';

import { useEffect, useState } from 'react';
import { Crown, Search, UserCheck, X } from 'lucide-react';
import CalendarPicker from '@/components/booking/CalendarPicker';
import TimeSlotPicker from '@/components/booking/TimeSlotPicker';
import { BOOKING_WINDOW_DAYS, WORKER_COUNT, describeItems, serializeItems } from '@/lib/schedule';
import { Field, adminInput } from '@/components/admin/FormDialog';
import { Segmented, primaryButton } from '@/components/admin/ui';
import { formatDateMn, formatMoney } from '@/lib/formatters';
import { normalizeEmail, normalizePhone } from '@/lib/loyalty';
import { isClinicCategory } from '@/lib/serviceCategories';

const CATEGORIES = [
  { key: 'all', label: 'Бүгд' },
  { key: 'Body Spa', label: 'Биеийн спа' },
  { key: 'Facial', label: 'Нүүр' },
  { key: 'Hair', label: 'Үс' },
  { key: 'Clinic', label: 'Клиник' },
];
const SOURCES = [
  { key: 'phone', label: 'Утсаар' },
  { key: 'walk-in', label: 'Биечлэн ирсэн' },
];

function Section({ title, children, aside }) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-lg font-bold">
          {title}
        </h3>
        {aside}
      </div>
      {children}
    </section>
  );
}

/**
 * Slide-over form for booking phone-call and walk-in clients.
 * Mounted fresh each time it opens, so presets only seed the initial state.
 */
export default function NewBookingDrawer({ today, presetDate, presetTime, loyaltyByEmail = {}, onClose, onCreated }) {
  const [source, setSource] = useState(presetDate === today && !presetTime ? 'walk-in' : 'phone');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [lookup, setLookup] = useState({ key: '', customer: null }); // registered account found by phone/email
  const [linkAccount, setLinkAccount] = useState(true);
  const [note, setNote] = useState('');
  const [quantities, setQuantities] = useState({});
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [date, setDate] = useState(presetDate || today);
  const [time, setTime] = useState(presetTime || null);
  const [slots, setSlots] = useState(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [services, setServices] = useState([]);

  const items = Object.entries(quantities).map(([serviceId, quantity]) => ({ serviceId, quantity }));
  const itemsParam = items.length ? serializeItems(items) : '';
  const order = items.length ? describeItems(items, services) : null;
  const people = order?.people || 0;
  const selectedSlot = slots?.find((s) => s.time === time);
  const normalizedPhone = normalizePhone(customerPhone);
  const phoneInvalid = !!customerPhone.trim() && !normalizedPhone;
  const normalizedEmail = normalizeEmail(customerEmail);
  const emailInvalid = !!customerEmail.trim() && !normalizedEmail;

  // Look the customer up by email (preferred) or phone; only a result for the current input counts
  const lookupKey = normalizedEmail ? `email=${normalizedEmail}` : normalizedPhone ? `phone=${normalizedPhone}` : '';
  const match = lookup.key === lookupKey ? lookup.customer : null;
  // The booking is linked to this email → it shows in that customer's history and Loyalty Member
  const linkedEmail = match && linkAccount ? match.email : normalizedEmail;
  const knownMember = linkedEmail ? loyaltyByEmail[linkedEmail] : null;

  useEffect(() => {
    (async () => {
      try {
        const data = await (await fetch('/api/admin/services')).json();
        if (!data.success) throw new Error(data.error);
        setServices(data.data);
      } catch {
        setError('Үйлчилгээний жагсаалт ачаалж чадсангүй. Цонхоо хаагаад дахин нээнэ үү.');
      }
    })();
  }, []);

  // Close on Escape
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Find a registered account for the typed phone/email (small delay while typing)
  useEffect(() => {
    if (!lookupKey) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/admin/customers?${lookupKey}`, { signal: controller.signal });
        const data = await res.json();
        setLookup({ key: lookupKey, customer: data.success ? data.customer : null });
      } catch {
        /* lookup is only a convenience */
      }
    }, 350);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [lookupKey]);

  // Re-read availability whenever the date or the treatments change
  useEffect(() => {
    if (!itemsParam) return;
    const controller = new AbortController();
    (async () => {
      setLoadingSlots(true);
      try {
        const query = new URLSearchParams({ date, items: itemsParam });
        const res = await fetch(`/api/admin/availability?${query}`, { signal: controller.signal });
        const data = await res.json();
        setSlots(data.success ? data.slots : null);
        if (!data.success) setError(data.error);
      } catch (err) {
        if (err.name !== 'AbortError') setError('Сүлжээний алдаа. Дахин оролдоно уу.');
      } finally {
        if (!controller.signal.aborted) setLoadingSlots(false);
      }
    })();
    return () => controller.abort();
  }, [date, itemsParam, refreshKey]);

  const changeQuantity = (serviceId, delta) =>
    setQuantities((prev) => {
      const total = Object.values(prev).reduce((sum, q) => sum + q, 0);
      if (delta > 0 && total >= WORKER_COUNT) return prev;
      const next = { ...prev, [serviceId]: Math.max(0, (prev[serviceId] || 0) + delta) };
      if (next[serviceId] === 0) delete next[serviceId];
      return next;
    });

  const pickNearest = () => {
    const first = slots?.find((s) => s.available);
    if (first) setTime(first.time);
  };

  const visibleServices = services.filter(
    (s) =>
      (category === 'all' || s.category === category || (category === 'Clinic' && isClinicCategory(s.category))) &&
      s.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  const phoneRequired = source === 'phone';
  const canSubmit =
    !!customerName.trim() &&
    (!phoneRequired || !!normalizedPhone) &&
    !phoneInvalid &&
    !emailInvalid &&
    people > 0 &&
    !!selectedSlot?.available &&
    !loadingSlots &&
    !submitting;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/admin/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail: linkedEmail || undefined,
          note,
          source,
          items,
          date,
          time,
        }),
      });
      const data = await res.json();
      if (data.success) {
        onCreated(data.data);
      } else {
        setError(data.error || 'Захиалга үүсгэж чадсангүй');
        // Someone else may have taken the slot: refresh the grid
        if (res.status === 409) setRefreshKey((k) => k + 1);
      }
    } catch {
      setError('Сүлжээний алдаа. Дахин оролдоно уу.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Шинэ захиалга">
      <div className="absolute inset-0 bg-foreground/50" onClick={onClose} />

      <form
        onSubmit={handleSubmit}
        className="relative w-full max-w-2xl h-full bg-background shadow-2xl flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-card">
          <div>
            <h2 className="text-xl font-extrabold">Шинэ захиалга</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Хаах"
            className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-muted cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">
          {/* 1. Client */}
          <Section title="Үйлчлүүлэгч">
            <Segmented label="Хэрхэн захиалсан" options={SOURCES} value={source} onChange={setSource} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Нэр">
                <input className={adminInput} autoComplete="off" value={customerName} onChange={(e) => setCustomerName(e.target.value)} autoFocus />
              </Field>
              <Field label={phoneRequired ? 'Утас' : 'Утас (заавал биш)'}>
                <input className={adminInput} type="tel" autoComplete="off" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />
                {phoneInvalid && <span className="mt-1.5 block text-sm text-rose-700">8 оронтой дугаар бичнэ үү</span>}
              </Field>
            </div>
            {match && (
              <label className="flex items-start gap-3 rounded-xl border border-emerald-300 bg-emerald-50 p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={linkAccount}
                  onChange={(e) => setLinkAccount(e.target.checked)}
                  className="mt-1 accent-emerald-600"
                />
                <span className="text-sm">
                  <span className="flex items-center gap-1.5 font-bold text-emerald-900">
                    <UserCheck className="w-4 h-4" /> Бүртгэлтэй үйлчлүүлэгч
                  </span>
                  <span className="block text-emerald-800">
                    {match.name || '—'} · {match.email}
                    {match.phone && ` · ${match.phone}`}
                  </span>
                  <span className="block text-sm text-emerald-800">Энэ бүртгэлд холбоно</span>
                </span>
              </label>
            )}
            {knownMember?.isMember && (
              <p className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                <Crown className="w-3.5 h-3.5" /> Loyalty Member · {knownMember.daysLeft} хоног үлдсэн
              </p>
            )}
            <details className="rounded-2xl border border-border">
              <summary className="cursor-pointer px-4 py-3 text-base font-bold">Имэйл, тэмдэглэл <span className="font-normal text-muted-foreground">(заавал биш)</span></summary>
              <div className="space-y-4 px-4 pb-4">
                <Field label="Имэйл">
                  <input className={adminInput} type="email" autoComplete="off" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} />
                  {emailInvalid && <span className="mt-1.5 block text-sm text-rose-700">Имэйл хаягаа шалгана уу</span>}
                </Field>
                <Field label="Тэмдэглэл">
                  <input className={adminInput} autoComplete="off" value={note} onChange={(e) => setNote(e.target.value)} />
                </Field>
              </div>
            </details>
          </Section>

          {/* 2. Treatments */}
          <Section
            title="Үйлчилгээ"
            aside={
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                  people >= WORKER_COUNT ? 'bg-amber-100 text-amber-800' : 'bg-primary/10 text-primary'
                }`}
              >
                {people} / {WORKER_COUNT} хүн
              </span>
            }
          >
            {order && (
              <div className="flex flex-wrap gap-2">
                {order.lines.map((l) => (
                  <span
                    key={l.serviceId}
                    className="inline-flex items-center gap-2 pl-3 pr-1 py-1 rounded-full bg-primary text-primary-foreground text-xs font-semibold"
                  >
                    {l.serviceName}
                    {l.quantity > 1 && <span className="opacity-80">×{l.quantity}</span>}
                    <button
                      type="button"
                      onClick={() => changeQuantity(l.serviceId, -l.quantity)}
                      aria-label={`${l.serviceName} хасах`}
                      className="w-7 h-7 cursor-pointer rounded-full bg-primary-foreground/20 hover:bg-primary-foreground/30 flex items-center justify-center"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                className={`${adminInput} pl-10`}
                placeholder="Үйлчилгээ хайх" aria-label="Үйлчилгээ хайх"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {CATEGORIES.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => setCategory(c.key)}
                  className={`h-10 px-4 cursor-pointer rounded-full text-sm font-semibold whitespace-nowrap border ${
                    category === c.key
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'border-border text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="border border-border rounded-xl divide-y divide-border max-h-80 overflow-y-auto bg-card">
              {visibleServices.length === 0 && (
                <p className="p-4 text-sm text-muted-foreground text-center">Олдсонгүй</p>
              )}
              {visibleServices.map((s) => {
                const qty = quantities[s.id] || 0;
                return (
                  <div
                    key={s.id}
                    className={`flex items-center gap-3 px-4 py-2.5 ${qty > 0 ? 'bg-primary/5' : ''}`}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-base font-semibold leading-snug">{s.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {s.durationMinutes} мин · {s.price ? formatMoney(s.price) : 'Үнэ лавлах'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {qty > 0 && (
                        <>
                          <button
                            type="button"
                            onClick={() => changeQuantity(s.id, -1)}
                            aria-label={`${s.name} хасах`}
                            className="w-10 h-10 cursor-pointer rounded-full border border-primary text-primary font-bold hover:bg-primary/10"
                          >
                            −
                          </button>
                          <span className="w-4 text-center text-sm font-bold text-primary">{qty}</span>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => changeQuantity(s.id, 1)}
                        disabled={people >= WORKER_COUNT}
                        aria-label={`${s.name} нэмэх`}
                        className="w-10 h-10 cursor-pointer rounded-full bg-primary text-primary-foreground font-bold hover:opacity-90 disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </Section>

          {/* 3. Date & time */}
          <Section
            title="Өдөр, цаг"
            aside={
              <button
                type="button"
                onClick={pickNearest}
                disabled={!slots?.some((s) => s.available) || loadingSlots}
                className="h-10 cursor-pointer rounded-full px-4 text-base font-bold text-primary hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Хамгийн ойрын цаг
              </button>
            }
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-card border border-border rounded-xl p-4">
                <CalendarPicker
                  value={date}
                  minDate={today}
                  maxDays={BOOKING_WINDOW_DAYS}
                  onChange={(d) => {
                    setDate(d);
                    setTime(null);
                  }}
                />
              </div>
              <div className="bg-card border border-border rounded-xl p-4">
                {people === 0 ? (
                  <p className="text-sm text-muted-foreground py-10 text-center">
                    Үйлчилгээ сонгосны дараа сул цаг гарна
                  </p>
                ) : (
                  <TimeSlotPicker
                    slots={slots}
                    hasDate
                    loading={loadingSlots}
                    selectedTime={time}
                    onSelect={setTime}
                    people={people}
                  />
                )}
              </div>
            </div>
          </Section>
        </div>

        {/* Footer */}
        <div className="border-t border-border bg-card px-6 py-4 space-y-3">
          {error && <p className="text-sm text-rose-600 font-medium">{error}</p>}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="text-sm">
              <p className="font-bold text-foreground">
                {formatDateMn(date)}
                {selectedSlot?.available && (
                  <span className="text-primary"> · {selectedSlot.time} – {selectedSlot.endTime}</span>
                )}
              </p>
              <p className="text-muted-foreground">
                {people} хүн · Нийт <span className="font-bold text-foreground">{formatMoney(order?.totalPrice)}</span>
              </p>
            </div>
            <button
              type="submit"
              disabled={!canSubmit}
              className={primaryButton}
            >
              {submitting ? 'Хадгалж байна...' : 'Захиалга нэмэх'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
