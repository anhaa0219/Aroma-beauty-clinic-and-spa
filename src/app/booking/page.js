'use client';

import { useMemo, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, Clock, Minus, Plus, Search, Users } from 'lucide-react';
import { servicesList, clinicList } from '@/lib/data';
import Navbar from '@/components/layout/Navbar';
import Steps from '@/components/booking/BookingSteps';
import { WORKER_COUNT, findService, serializeItems } from '@/lib/schedule';
import { formatMoney } from '@/lib/formatters';

const CATEGORY_LABELS = {
  'Body Spa': 'Биеийн спа',
  Facial: 'Нүүрний арчилгаа',
  Hair: 'Үсний эмчилгээ',
  Mesotherapy: 'Мезотерапи',
  Botox: 'Ботокс',
  Filler: 'Филлер',
  Peeling: 'Пилинг',
  Threads: 'Утсан лифтинг',
};
const categoryLabel = (c) => CATEGORY_LABELS[c] || c || 'Бусад';

const bookableServices = [
  ...servicesList,
  ...clinicList.map((service) => ({ ...service, category: service.category || 'Clinic' })),
];
const CATEGORIES = [...new Set(bookableServices.map((s) => s.category || 'Other'))];

function BookingStepOneContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // { serviceId: quantity } — each unit is one person, i.e. one worker
  const [quantities, setQuantities] = useState(() => {
    const id = searchParams.get('serviceId');
    return findService(id) ? { [id]: 1 } : {};
  });
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');

  const totalPeople = Object.values(quantities).reduce((sum, q) => sum + q, 0);
  const totalPrice = Object.entries(quantities).reduce(
    (sum, [id, q]) => sum + (findService(id)?.price || 0) * q,
    0
  );
  const isFull = totalPeople >= WORKER_COUNT;
  const selected = Object.entries(quantities).map(([id, qty]) => ({ service: findService(id), qty }));

  const changeQuantity = (serviceId, delta) =>
    setQuantities((prev) => {
      const current = prev[serviceId] || 0;
      const total = Object.values(prev).reduce((sum, q) => sum + q, 0);
      if (delta > 0 && total >= WORKER_COUNT) return prev;
      const next = { ...prev, [serviceId]: Math.max(0, current + delta) };
      if (next[serviceId] === 0) delete next[serviceId];
      return next;
    });

  const handleContinue = () => {
    if (totalPeople === 0) return;
    const items = Object.entries(quantities).map(([serviceId, quantity]) => ({ serviceId, quantity }));
    router.push(`/booking/time?items=${serializeItems(items)}`);
  };

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookableServices.filter(
      (s) =>
        (category === 'all' || (s.category || 'Other') === category) &&
        (!q || s.name.toLowerCase().includes(q) || (s.description || '').toLowerCase().includes(q))
    );
  }, [category, query]);

  const grouped = visible.reduce((acc, s) => {
    const cat = s.category || 'Other';
    (acc[cat] ||= []).push(s);
    return acc;
  }, {});

  const chip = (active) =>
    `shrink-0 px-4 h-9 rounded-full text-sm font-semibold border transition-colors cursor-pointer ${
      active ? 'bg-primary text-primary-foreground border-primary' : 'bg-card text-foreground/75 border-border hover:border-primary/50'
    }`;

  return (
    <div className="w-full flex flex-col">
      <Navbar />
      <div className="max-w-6xl mx-auto py-10 px-4 text-foreground w-full pb-32 lg:pb-10">
        <button
          onClick={() => router.back()}
          className="mb-6 text-primary font-medium hover:opacity-70 inline-flex items-center gap-1 transition-opacity cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Буцах
        </button>

        <Steps current={0} />

        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-2 text-primary text-center">
          Үйлчилгээгээ сонгоно уу
        </h1>
        <p className="text-center text-muted-foreground mb-8">
          Нэг үйлчилгээ = нэг хүн. Нэг удаад {WORKER_COUNT} хүртэл хүн захиалах боломжтой.
        </p>

        <div className="grid lg:grid-cols-[1fr_340px] gap-8 items-start">
          {/* ---- LEFT: search, categories, list ---- */}
          <div className="min-w-0">
            <div className="relative mb-4">
              <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Үйлчилгээ хайх..."
                className="w-full h-12 pl-11 pr-4 rounded-2xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            <div className="sticky top-16 md:top-20 z-20 -mx-4 px-4 py-3 bg-background/90 backdrop-blur flex gap-2 overflow-x-auto">
              <button className={chip(category === 'all')} onClick={() => setCategory('all')}>Бүгд</button>
              {CATEGORIES.map((c) => (
                <button key={c} className={chip(category === c)} onClick={() => setCategory(c)}>
                  {categoryLabel(c)}
                </button>
              ))}
            </div>

            {visible.length === 0 && (
              <p className="text-center text-muted-foreground py-16">«{query}» гэсэн үйлчилгээ олдсонгүй.</p>
            )}

            {Object.entries(grouped).map(([cat, services]) => (
              <section key={cat} className="mt-6">
                <h2 className="text-lg font-bold mb-3">{categoryLabel(cat)}</h2>
                <div className="flex flex-col gap-3">
                  {services.map((service) => {
                    const qty = quantities[service.id] || 0;
                    return (
                      <div
                        key={service.id}
                        className={`rounded-2xl border p-4 sm:p-5 flex items-center gap-4 transition-all ${
                          qty > 0 ? 'border-primary bg-primary/5 ring-2 ring-primary/15' : 'border-border bg-card hover:border-primary/40'
                        }`}
                      >
                        <div className="min-w-0 grow">
                          <h3 className="font-bold leading-snug">{service.name}</h3>
                          {service.description && (
                            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{service.description}</p>
                          )}
                          <p className="text-sm mt-2 flex items-center gap-3">
                            <span className="inline-flex items-center gap-1 text-muted-foreground">
                              <Clock className="w-3.5 h-3.5" /> {service.durationMinutes} мин
                            </span>
                            <span className="font-bold text-primary">
                              {service.price ? formatMoney(service.price) : 'Үнэ лавлах'}
                            </span>
                          </p>
                        </div>

                        {qty === 0 ? (
                          <button
                            onClick={() => changeQuantity(service.id, 1)}
                            disabled={isFull}
                            className="shrink-0 h-10 px-5 rounded-full border border-primary text-primary text-sm font-bold hover:bg-primary hover:text-primary-foreground transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                          >
                            Нэмэх
                          </button>
                        ) : (
                          <div className="shrink-0 flex items-center gap-2">
                            <button onClick={() => changeQuantity(service.id, -1)} aria-label="Хасах"
                              className="w-9 h-9 rounded-full border border-primary text-primary inline-flex items-center justify-center hover:bg-primary/10 cursor-pointer">
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="w-5 text-center font-bold text-primary">{qty}</span>
                            <button onClick={() => changeQuantity(service.id, 1)} disabled={isFull} aria-label="Нэмэх"
                              className="w-9 h-9 rounded-full border border-primary text-primary inline-flex items-center justify-center hover:bg-primary/10 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer">
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>

          {/* ---- RIGHT: summary (desktop) ---- */}
          <aside className="hidden lg:flex flex-col gap-4 sticky top-28 rounded-3xl bg-primary text-primary-foreground p-6 shadow-xl">
            <h2 className="font-bold text-lg">Таны захиалга</h2>
            {selected.length === 0 ? (
              <p className="text-sm opacity-75">Үйлчилгээ сонгоогүй байна. Зүүн талаас «Нэмэх» дарна уу.</p>
            ) : (
              <ul className="flex flex-col gap-3 text-sm">
                {selected.map(({ service, qty }) => (
                  <li key={service.id} className="flex justify-between gap-3">
                    <span>{service.name}{qty > 1 && <b> × {qty}</b>}</span>
                    <span className="shrink-0 opacity-90">{service.price ? formatMoney(service.price * qty) : '—'}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="flex items-center gap-2 text-sm opacity-90">
              <Users className="w-4 h-4" /> {totalPeople} / {WORKER_COUNT} хүн
            </p>
            <div className="flex items-end justify-between border-t border-white/20 pt-4">
              <span className="text-sm opacity-80">Нийт</span>
              <span className="text-2xl font-extrabold">{formatMoney(totalPrice)}</span>
            </div>
            <button
              onClick={handleContinue}
              disabled={totalPeople === 0}
              className="w-full py-3.5 rounded-2xl font-extrabold bg-white text-primary inline-flex items-center justify-center gap-2 shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-40 disabled:hover:translate-y-0 disabled:cursor-not-allowed cursor-pointer"
            >
              Өдөр, цаг сонгох <ArrowRight className="w-4 h-4" />
            </button>
          </aside>
        </div>
      </div>

      {/* ---- Mobile bottom bar ---- */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-background/95 backdrop-blur border-t border-border p-4 flex items-center justify-between gap-4">
        <div className="text-sm">
          <p className="font-bold text-primary">{totalPeople} / {WORKER_COUNT} хүн</p>
          <p className="text-muted-foreground">{totalPeople > 0 ? formatMoney(totalPrice) : 'Үйлчилгээ сонгоно уу'}</p>
        </div>
        <button
          onClick={handleContinue}
          disabled={totalPeople === 0}
          className="h-12 px-6 rounded-full bg-primary text-primary-foreground font-bold inline-flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Үргэлжлүүлэх <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export default function BookingStepOne() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-primary">Ачаалж байна...</div>}>
      <BookingStepOneContent />
    </Suspense>
  );
}
