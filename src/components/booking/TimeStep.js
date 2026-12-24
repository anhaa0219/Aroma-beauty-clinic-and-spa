'use client';

import { useEffect, useRef, useState } from 'react';
import { CalendarDays, Loader2, Minus, Plus } from 'lucide-react';
import CalendarPicker from '@/components/booking/CalendarPicker';
import { BOOKING_WINDOW_DAYS, WORKER_COUNT, salonNow, serializeItems } from '@/lib/schedule';
import { addDays, formatDate, formatMoney } from '@/lib/formatters';
import { useT } from '@/components/LangProvider';

const QUICK_DAYS = 14;
const WEEKDAY_SHORT = ['Ня', 'Да', 'Мя', 'Лх', 'Пү', 'Ба', 'Бя'];
const PERIODS = [
  { label: 'Өглөө', from: '00:00', to: '12:00' },
  { label: 'Өдөр', from: '12:00', to: '17:00' },
  { label: 'Орой', from: '17:00', to: '24:00' },
];
const weekday = (date) => new Date(`${date}T00:00:00Z`).getUTCDay();

/**
 * How many people, which day, what time. Opens on the nearest day that has a free time;
 * only bookable times are shown and tapping one moves on.
 */
export default function TimeStep({ order, items, initialDate, onQuantity, onAddService, onPick }) {
  const t = useT();
  const [today] = useState(() => salonNow().date);
  const [date, setDate] = useState(initialDate || today);
  // Until the customer picks a day, full days are skipped automatically
  const [picked, setPicked] = useState(!!initialDate);
  const [showCalendar, setShowCalendar] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null); // { key, times } | { key, error }

  const itemsParam = serializeItems(items);
  const key = `${date}|${itemsParam}|${attempt}`;
  const current = result?.key === key ? result : null;

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        const res = await fetch(`/api/bookings?${new URLSearchParams({ date, items: itemsParam })}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.error);
        const times = data.slots.filter((s) => s.available);
        if (!times.length && !picked && date < addDays(today, QUICK_DAYS - 1)) {
          setDate(addDays(date, 1));
          return;
        }
        setResult({ key, times });
      } catch {
        if (!controller.signal.aborted) setResult({ key, error: true });
      }
    })();
    return () => controller.abort();
  }, [key, date, itemsParam, picked, today]);

  // Keep the selected day visible in the scrolling strip
  const stripRef = useRef(null);
  useEffect(() => {
    const strip = stripRef.current;
    const day = strip?.querySelector('[aria-pressed="true"]');
    if (day) strip.scrollLeft = day.offsetLeft - strip.offsetLeft - (strip.clientWidth - day.clientWidth) / 2;
  }, [date, showCalendar]);

  const pickDate = (d) => {
    setPicked(true);
    setDate(d);
  };

  const quickDays = Array.from({ length: QUICK_DAYS }, (_, i) => addDays(today, i));
  const round = 'w-10 h-10 rounded-full border border-primary text-primary inline-flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer';

  return (
    <div className="space-y-6">
      {/* People per treatment */}
      <div className="rounded-2xl bg-muted/60 p-4">
        <ul className="space-y-3">
          {order.lines.map((l) => (
            <li key={l.serviceId} className="flex items-center justify-between gap-3">
              <span className="min-w-0">
                <span className="block text-sm font-semibold leading-snug">{t(l.serviceName)}</span>
                <span className="text-sm text-muted-foreground">{formatMoney(l.price * l.quantity)}</span>
              </span>
              <span className="shrink-0 flex items-center gap-2">
                <button
                  type="button"
                  className={round}
                  onClick={() => onQuantity(l.serviceId, -1)}
                  disabled={order.people <= 1}
                  aria-label={t('{0}: хүн хасах', t(l.serviceName))}
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center text-sm font-bold tabular-nums">{l.quantity}{' '}{t('хүн')}</span>
                <button
                  type="button"
                  className={round}
                  onClick={() => onQuantity(l.serviceId, 1)}
                  disabled={order.people >= WORKER_COUNT}
                  aria-label={t('{0}: хүн нэмэх', t(l.serviceName))}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </span>
            </li>
          ))}
        </ul>
        {order.people < WORKER_COUNT && (
          <button type="button" onClick={onAddService} className="mt-2 min-h-10 text-sm font-semibold text-primary cursor-pointer">{t('+ Хамт ирэх хүнд өөр үйлчилгээ нэмэх')}</button>
        )}
      </div>

      {/* Day */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-bold">{formatDate(date, t.lang)}</h3>
          <button
            type="button"
            onClick={() => setShowCalendar((v) => !v)}
            aria-expanded={showCalendar}
            className="min-h-10 inline-flex items-center gap-1.5 text-sm font-semibold text-primary cursor-pointer"
          >
            <CalendarDays className="w-4 h-4" /> {showCalendar ? t('Хаах') : t('Календарь')}
          </button>
        </div>
        {showCalendar ? (
          <div className="rounded-2xl border border-border p-4">
            <CalendarPicker
              value={date}
              minDate={today}
              maxDays={BOOKING_WINDOW_DAYS}
              onChange={(d) => {
                pickDate(d);
                setShowCalendar(false);
              }}
            />
          </div>
        ) : (
          <div ref={stripRef} className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 sm:-mx-6 sm:px-6">
            {quickDays.map((d, i) => (
              <button
                key={d}
                type="button"
                onClick={() => pickDate(d)}
                aria-pressed={d === date}
                className={`shrink-0 min-w-[4.5rem] px-3 py-2.5 rounded-2xl border flex flex-col items-center transition-colors cursor-pointer ${
                  d === date ? 'bg-primary border-primary text-primary-foreground' : 'bg-card border-border hover:border-primary'
                }`}
              >
                <span className={`text-sm font-semibold ${d === date ? '' : 'text-muted-foreground'}`}>
                  {i === 0 ? t('Өнөөдөр') : i === 1 ? t('Маргааш') : t(WEEKDAY_SHORT[weekday(d)])}
                </span>
                <span className="text-xl font-extrabold tabular-nums">{Number(d.slice(8))}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Time */}
      <div className="min-h-48" aria-live="polite">
        {!current ? (
          <p className="flex items-center justify-center gap-2 py-16 text-muted-foreground">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />{' '}{t('Сул цаг хайж байна...')}</p>
        ) : current.error ? (
          <div className="py-12 text-center">
            <p className="text-rose-600 font-medium mb-3">{t('Сул цагийг ачаалж чадсангүй.')}</p>
            <button type="button" onClick={() => setAttempt((n) => n + 1)} className="h-11 px-6 rounded-full bg-primary text-primary-foreground font-bold cursor-pointer">{t('Дахин оролдох')}</button>
          </div>
        ) : current.times.length === 0 ? (
          <p className="py-14 text-center text-muted-foreground">{t('Энэ өдөр сул цаг алга. Өөр өдөр сонгоно уу.')}</p>
        ) : (
          <div className="space-y-5">
            {PERIODS.map(({ label, from, to }) => {
              const times = current.times.filter((s) => s.time >= from && s.time < to);
              if (!times.length) return null;
              return (
                <div key={label}>
                  <h4 className="text-sm font-semibold text-muted-foreground mb-2">{t(label)}</h4>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {times.map((s) => (
                      <button
                        key={s.time}
                        type="button"
                        onClick={() => onPick(date, s.time)}
                        className="h-12 rounded-xl border border-primary/30 bg-card text-base font-bold tabular-nums transition-colors hover:bg-primary hover:text-primary-foreground active:bg-primary active:text-primary-foreground cursor-pointer"
                      >
                        {s.time}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
