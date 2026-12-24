'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Check } from 'lucide-react';
import ServiceStep from '@/components/booking/ServiceStep';
import TimeStep from '@/components/booking/TimeStep';
import DetailsStep from '@/components/booking/DetailsStep';
import { ALL_SLOTS, describeItems, findService, isValidDate, parseItems, salonNow, serializeItems } from '@/lib/schedule';
import { formatDate, formatMoney } from '@/lib/formatters';
import { isBookedOnline } from '@/lib/serviceCategories';
import { itemsText } from '@/lib/i18n';
import { useT } from '@/components/LangProvider';

// The whole booking lives in the URL (?items=trt-1:2&date=…&time=…), so the phone's
// back button goes one step back and a refresh loses nothing.
const go = (params, { replace = false } = {}) => {
  const query = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
  window.history[replace ? 'replaceState' : 'pushState'](null, '', `/booking${query ? `?${query}` : ''}`);
};

function Section({ number, title, state, summary, onEdit, children }) {
  const t = useT();
  const active = state === 'current';
  return (
    <section
      aria-current={active ? 'step' : undefined}
      className={`rounded-3xl border bg-card ${active ? 'border-primary/40 shadow-sm' : 'border-border'}`}
    >
      <div className="flex items-center gap-3 p-4 sm:px-6">
        <span
          className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-sm font-bold ${
            state === 'todo' ? 'bg-muted text-muted-foreground' : 'bg-primary text-primary-foreground'
          }`}
        >
          {state === 'done' ? <Check className="w-4 h-4" strokeWidth={3} /> : number}
        </span>
        <div className="min-w-0 grow">
          <h2 className={state === 'done' ? 'text-sm text-muted-foreground' : `text-lg font-bold ${active ? '' : 'text-muted-foreground'}`}>
            {title}
          </h2>
          {state === 'done' && <p className="font-semibold leading-snug">{summary}</p>}
        </div>
        {state === 'done' && (
          <button type="button" onClick={onEdit} className="shrink-0 h-10 px-2 text-sm font-semibold text-primary cursor-pointer">{t('Өөрчлөх')}</button>
        )}
      </div>
      {active && <div className="px-4 pb-5 sm:px-6 sm:pb-6">{children}</div>}
    </section>
  );
}

export default function BookingFlow({ services }) {
  const t = useT();
  const params = useSearchParams();
  const [slotTaken, setSlotTaken] = useState(false);

  // Clinic treatments and those without a fixed price are booked by phone (the list offers a call)
  const parsed = parseItems(params.get('items') || params.get('serviceId'), services);
  const items = parsed?.every((i) => isBookedOnline(findService(i.serviceId, services))) ? parsed : null;
  const order = items && describeItems(items, services);
  const itemsParam = items ? serializeItems(items) : '';

  const dateParam = params.get('date');
  const date = isValidDate(dateParam) && dateParam >= salonNow().date ? dateParam : '';
  const time = date && ALL_SLOTS.includes(params.get('time')) ? params.get('time') : '';
  const category = params.get('category');
  const choosing = params.get('choose'); // 'add' = another treatment, 'change' = start over

  const step = !items || choosing ? 1 : !time ? 2 : 3;
  const stateOf = (n) => (n === step ? 'current' : n < step ? 'done' : 'todo');

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step, category]);

  const pickService = (id) => {
    const quantities = Object.fromEntries((choosing === 'add' && items ? items : []).map((i) => [i.serviceId, i.quantity]));
    quantities[id] = (quantities[id] || 0) + 1;
    go({ items: serializeItems(Object.entries(quantities).map(([serviceId, quantity]) => ({ serviceId, quantity }))), date });
  };

  const changeQuantity = (id, delta) => {
    const next = items
      .map((i) => (i.serviceId === id ? { ...i, quantity: i.quantity + delta } : i))
      .filter((i) => i.quantity > 0);
    if (next.length) go({ items: serializeItems(next), date }, { replace: true });
  };

  return (
    <main className="w-full max-w-2xl mx-auto px-4 py-6 sm:py-10 text-foreground">
      <h1 className="font-display text-4xl text-balance mb-6 md:text-5xl">{t('Цаг захиалах')}</h1>

      <div className="space-y-3">
        <Section
          number={1}
          title={t('Үйлчилгээ')}
          state={stateOf(1)}
          summary={order && `${itemsText({ items: order.lines }, t)} · ${formatMoney(order.totalPrice)}`}
          onEdit={() => go({ items: itemsParam, choose: 'change' })}
        >
          <ServiceStep
            services={services}
            category={category}
            onCategory={(c) => go({ items: itemsParam, date, choose: choosing, category: c })}
            onPick={pickService}
          />
        </Section>

        <Section
          number={2}
          title={t('Өдөр, цаг')}
          state={stateOf(2)}
          summary={time && `${formatDate(date, t.lang)} · ${time}`}
          onEdit={() => go({ items: itemsParam, date })}
        >
          {slotTaken && (
            <p role="alert" className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">{t('Уучлаарай, тэр цагийг дөнгөж сая өөр хүн авчихлаа. Өөр цаг сонгоно уу.')}</p>
          )}
          {order && (
            <TimeStep
              order={order}
              items={items}
              initialDate={date}
              onQuantity={changeQuantity}
              onAddService={() => go({ items: itemsParam, date, choose: 'add' })}
              onPick={(d, slot) => {
                setSlotTaken(false);
                go({ items: itemsParam, date: d, time: slot });
              }}
            />
          )}
        </Section>

        <Section number={3} title={t('Таны мэдээлэл')} state={stateOf(3)}>
          {order && (
            <DetailsStep
              order={order}
              items={items}
              date={date}
              time={time}
              onSlotTaken={() => {
                setSlotTaken(true);
                go({ items: itemsParam, date }, { replace: true });
              }}
            />
          )}
        </Section>
      </div>
    </main>
  );
}
