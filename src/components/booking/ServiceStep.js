'use client';

import { useState } from 'react';
import { ArrowLeft, ChevronRight, Clock, Droplets, Flower2, Phone, Scissors, Search, Smile, Sparkles, Syringe, Waves, Wind } from 'lucide-react';
import FinderLink from '@/components/finder/FinderLink';
import { salonInfo } from '@/lib/data';
import { formatMoney } from '@/lib/formatters';
import { SERVICE_CATEGORIES, isBookedOnline, isClinicCategory } from '@/lib/serviceCategories';
import { useT } from '@/components/LangProvider';

const ICONS = {
  'Body Spa': Flower2,
  Facial: Sparkles,
  Hair: Scissors,
  Mesotherapy: Droplets,
  Botox: Syringe,
  Threads: Waves,
  Filler: Smile,
  Peeling: Wind,
};

function ServiceRow({ service, onPick }) {
  const t = useT();
  const details = (
    <span className="min-w-0 grow text-left">
      <span className="block font-bold leading-snug">{t(service.name)}</span>
      {service.description && (
        <span className="mt-1 text-sm text-muted-foreground line-clamp-2">{t(service.description)}</span>
      )}
      <span className="mt-2 flex items-center gap-3 text-sm">
        <span className="font-bold text-primary">{service.price ? formatMoney(service.price) : t('Үнэ лавлах')}</span>
        <span className="inline-flex items-center gap-1 text-muted-foreground">
          <Clock className="w-3.5 h-3.5" /> {service.durationMinutes}{' '}{t('мин')}</span>
      </span>
    </span>
  );
  const box = 'w-full flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary active:bg-primary/5';

  if (!isBookedOnline(service)) {
    return (
      <a href={`tel:${salonInfo.details.bookingPhone}`} className={box}>
        {details}
        <span className="shrink-0 h-10 px-4 rounded-full border border-primary text-primary text-sm font-bold inline-flex items-center gap-1.5">
          <Phone className="w-4 h-4" />{' '}{t('Залгах')}</span>
      </a>
    );
  }
  return (
    <button type="button" onClick={() => onPick(service.id)} className={`${box} cursor-pointer`}>
      {details}
      <ChevronRight className="w-5 h-5 shrink-0 text-primary" />
    </button>
  );
}

/** Pick one treatment: category tiles → list. Search skips the tiles. One tap selects. */
export default function ServiceStep({ services, category, onCategory, onPick }) {
  const t = useT();
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const categories = SERVICE_CATEGORIES.filter((c) => services.some((s) => s.category === c.key));
  const current = categories.find((c) => c.key === category);
  const list = q
    ? services.filter((s) => `${s.name} ${s.description || ''} ${t(s.name)} ${t(s.description || '')}`.toLowerCase().includes(q))
    : current
      ? services.filter((s) => s.category === current.key)
      : null;

  return (
    <div>
      <div className="relative mb-4">
        <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('Хайх: массаж, ботокс...')}
          aria-label={t('Үйлчилгээ хайх')}
          className="w-full h-12 pl-11 pr-4 rounded-2xl border border-border bg-card text-base focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
      </div>

      {!list && <FinderLink short className="mb-4" />}
      {!list && (
        <div className="grid grid-cols-2 gap-3">
          {categories.map(({ key, label, hint }) => {
            const Icon = ICONS[key];
            return (
            <button
              key={key}
              type="button"
              onClick={() => onCategory(key)}
              className="flex flex-col items-start rounded-2xl border border-border bg-card p-4 text-left transition-colors hover:border-primary active:bg-primary/5 cursor-pointer"
            >
              <span className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3">
                <Icon className="w-5 h-5" />
              </span>
              <span className="block font-bold leading-tight">{t(label)}</span>
              <span className="block text-sm text-muted-foreground mt-1">{t(hint)}</span>
              {isClinicCategory(key) && (
                <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-violet"><Phone className="h-3.5 w-3.5 shrink-0" /> {t('Утсаар')}</span>
              )}
            </button>
            );
          })}
        </div>
      )}

      {list && (
        <>
          {!q && (
            <button
              type="button"
              onClick={() => onCategory(null)}
              className="mb-3 min-h-10 inline-flex items-center gap-1.5 text-sm font-semibold text-primary cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />{' '}{t('Бүх төрөл')}<span className="text-foreground">· {t(current.label)}</span>
            </button>
          )}
          <div className="flex flex-col gap-3">
            {list.map((s) => (
              <ServiceRow key={s.id} service={s} onPick={onPick} />
            ))}
          </div>
          {list.length === 0 && (
            <p className="text-center text-muted-foreground py-10">«{query}{t('» гэсэн үйлчилгээ олдсонгүй.')}</p>
          )}
        </>
      )}
    </div>
  );
}
