'use client';

import { useState } from 'react';
import FormDialog, { CheckField, Dialog, Field, NumberInput, adminInput } from '@/components/admin/FormDialog';
import { primaryButton, quietButton } from '@/components/admin/ui';
import { adminFetch } from '@/lib/adminFetch';
import { formatDateMn, formatMoney } from '@/lib/formatters';
import { GIFT_MAX, GIFT_MIN } from '@/lib/gift';

/** The conditions of the gift cards sold from now on. */
export function GiftSettingsForm({ settings, onClose, onSaved }) {
  const [enabled, setEnabled] = useState(settings.enabled);
  const [months, setMonths] = useState(String(settings.months));
  const [terms, setTerms] = useState(settings.terms.join('\n'));
  const save = async () => {
    const res = await adminFetch('/api/admin/gifts/settings', 'PUT', { enabled, months: Number(months) || 0, terms: terms.split('\n') });
    if (!res.success) return res.error;
    onSaved(res.data);
  };
  return (
    <FormDialog title="Бэлгийн картын нөхцөл" onClose={onClose} onSave={save}>
      <CheckField checked={enabled} onChange={setEnabled}>Сайтаар зарна</CheckField>
      <Field label="Хүчинтэй хугацаа (сар)" hint="Карт авсан өдрөөс тоолно. 0 бол хугацаагүй. Өмнө зарагдсан картын хугацаа өөрчлөгдөхгүй.">
        <NumberInput value={months} onChange={setMonths} />
      </Field>
      <Field label="Нөхцөл" hint="Мөр бүрд нэг нөхцөл бичнэ. Бэлгийн картын хуудсанд харагдана. Хугацааг өөрөө нэмж бичдэг.">
        <textarea rows={6} value={terms} onChange={(e) => setTerms(e.target.value)} className={adminInput} />
      </Field>
    </FormDialog>
  );
}

/** A card sold at the salon (cash, bank app…): makes one with its own code. */
export function NewGiftCard({ onClose, onCreated }) {
  const [f, setF] = useState({ amount: '', to: '', customerName: '', customerPhone: '', message: '' });
  const [card, setCard] = useState(null);
  const [copied, setCopied] = useState(false);
  const set = (key) => (e) => setF({ ...f, [key]: e.target.value });
  const save = async () => {
    const res = await adminFetch('/api/admin/gifts', 'POST', { ...f, amount: Number(f.amount) });
    if (!res.success) return res.error;
    onCreated(res.data);
    setCard(res.data);
  };
  if (card) {
    const copy = () => navigator.clipboard.writeText(card.gift.code).then(() => setCopied(true), () => {});
    return (
      <Dialog title="Карт бэлэн боллоо" onClose={onClose} footer={<div className="flex justify-between gap-3"><button onClick={copy} className={quietButton}>{copied ? 'Хуулсан' : 'Код хуулах'}</button><button onClick={onClose} className={primaryButton}>Болсон</button></div>}>
        <div className="text-center">
          <p className="font-mono text-2xl font-bold break-words text-primary">{card.gift.code}</p>
          <p className="mt-3 text-lg">{card.gift.to}, <b className="tabular-nums">{formatMoney(card.gift.amount)}</b></p>
          <p className="mt-1 text-base text-muted-foreground">{card.gift.expiresAt ? `${card.gift.expiresAt.slice(0, 4)} оны ${formatDateMn(card.gift.expiresAt)} хүртэл` : 'Хугацаагүй'}</p>
        </div>
      </Dialog>
    );
  }
  return (
    <FormDialog title="Карт үүсгэх" onClose={onClose} onSave={save} saveLabel="Код гаргах">
      <p className="text-base text-muted-foreground">Салон дээр мөнгийг нь авсны дараа үүсгэнэ. И-баримтыг кассаараа гаргана.</p>
      <Field label="Дүн (₮)" hint={`${formatMoney(GIFT_MIN)}–${formatMoney(GIFT_MAX)}, мянгатаар`}><NumberInput value={f.amount} onChange={(amount) => setF({ ...f, amount })} /></Field>
      <Field label="Хэнд бэлэглэх"><input maxLength={60} value={f.to} onChange={set('to')} className={adminInput} /></Field>
      <Field label="Авсан хүний нэр"><input maxLength={80} value={f.customerName} onChange={set('customerName')} className={adminInput} /></Field>
      <Field label="Утас"><input inputMode="tel" maxLength={12} value={f.customerPhone} onChange={set('customerPhone')} className={adminInput} /></Field>
      <Field label="Мэндчилгээ (заавал биш)"><input maxLength={120} value={f.message} onChange={set('message')} className={adminInput} /></Field>
    </FormDialog>
  );
}
