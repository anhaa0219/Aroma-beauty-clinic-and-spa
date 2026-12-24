'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Clock } from 'lucide-react';
import BookButton from '@/components/services/BookButton';
import RatingLine from '@/components/reviews/RatingLine';
import { formatMoney } from '@/lib/formatters';
import { useT } from '@/components/LangProvider';

const FIRST = 6; // treatments shown before "show all"
const LONG_TEXT = 90;

function Service({ service }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const description = t(service.description || '');
  const long = description.length > LONG_TEXT;
  return (
    <li className="flex flex-col rounded-2xl border border-border bg-card p-5">
      <h3 className="text-lg leading-snug font-bold text-pretty"><Link href={`/services/${service.id}`} className="hover:text-primary">{t(service.name)}</Link></h3>
      <RatingLine rating={service.rating} className="mt-1" />
      {service.description && (
        <p className={`mt-1 text-base leading-relaxed text-muted-foreground ${long && !open ? 'line-clamp-2' : ''}`}>{description}</p>
      )}
      {long && (
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="inline-flex min-h-11 cursor-pointer items-center gap-1 self-start text-base font-semibold text-primary">
          {open ? t('Хураах') : t('Дэлгэрэнгүй')} <ChevronDown className={`h-4 w-4 ${open ? 'rotate-180' : ''}`} />
        </button>
      )}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="text-lg font-extrabold tabular-nums">{service.price ? formatMoney(service.price) : t('Үнэ лавлах')}</span>
          <span className="inline-flex items-center gap-1.5 text-base text-muted-foreground"><Clock className="h-4 w-4" /> {service.durationMinutes}{' '}{t('мин')}</span>
        </p>
        <BookButton service={service} />
      </div>
    </li>
  );
}

function Group({ group }) {
  const t = useT();
  const [all, setAll] = useState(false);
  const shown = all ? group.services : group.services.slice(0, FIRST);
  return (
    <>
      <ul className="grid gap-4 md:grid-cols-2">
        {shown.map((s) => <Service key={s.id} service={s} />)}
      </ul>
      {shown.length < group.services.length && (
        <button type="button" onClick={() => setAll(true)} className="mx-auto mt-8 flex h-12 cursor-pointer items-center gap-2 rounded-full border border-primary px-7 text-base font-bold text-primary hover:bg-primary/5">{t('Бүгдийг үзэх (')}{group.services.length}) <ChevronDown className="h-5 w-5" />
        </button>
      )}
    </>
  );
}

/** One category at a time keeps the page short. */
export default function ServiceTabs({ groups, type }) {
  const t = useT();
  const [active, setActive] = useState((groups.find((g) => g.key === type) || groups[0])?.key);
  return (
    <>
      <div className="mt-10 mb-8 flex gap-2 max-sm:-mx-4 max-sm:overflow-x-auto max-sm:px-4 max-sm:[scrollbar-width:none] sm:flex-wrap md:mt-12" role="group" aria-label={t('Үйлчилгээний төрөл')}>
        {groups.map((g) => (
          <button
            key={g.key}
            type="button"
            aria-pressed={g.key === active}
            onClick={() => setActive(g.key)}
            className={`h-12 shrink-0 cursor-pointer rounded-full px-5 whitespace-nowrap text-base font-bold transition-colors ${
              g.key === active ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground hover:bg-primary/10'
            }`}
          >
            {t(g.label)} <span className="ml-1 font-semibold tabular-nums opacity-70">{g.services.length}</span>
          </button>
        ))}
      </div>
      {groups.map((g) => (
        <div key={g.key} hidden={g.key !== active}><Group group={g} /></div>
      ))}
    </>
  );
}
