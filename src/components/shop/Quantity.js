'use client';

import { Minus, Plus } from 'lucide-react';
import { useT } from '@/components/LangProvider';

const step =
  'flex h-11 w-11 items-center justify-center rounded-full text-primary hover:bg-primary/10 disabled:text-muted-foreground/50 disabled:hover:bg-transparent cursor-pointer disabled:cursor-default';

export default function Quantity({ value, max, onChange }) {
  const t = useT();
  return (
    <div className="flex shrink-0 items-center rounded-full border border-border p-0.5" role="group" aria-label={t('Тоо ширхэг')}>
      <button type="button" aria-label={t('Хасах')} disabled={value <= 1} onClick={() => onChange(value - 1)} className={step}><Minus className="h-4 w-4" /></button>
      <span className="w-7 text-center text-lg font-bold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" aria-label={t('Нэмэх')} disabled={value >= max} onClick={() => onChange(value + 1)} className={step}><Plus className="h-4 w-4" /></button>
    </div>
  );
}
