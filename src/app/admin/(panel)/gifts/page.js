'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Settings2 } from 'lucide-react';
import { adminInput } from '@/components/admin/FormDialog';
import { GiftSettingsForm, NewGiftCard } from '@/components/admin/GiftForms';
import { EmptyNote, ErrorNote, PageHeader, listCard, primaryButton, quietButton } from '@/components/admin/ui';
import { adminFetch } from '@/lib/adminFetch';
import { isGiftExpired } from '@/lib/gift';
import { formatMoney } from '@/lib/formatters';
import { formatPhone } from '@/lib/loyalty';

const plain = (s) => String(s || '').toLowerCase().replace(/[\s-]/g, '');
const when = (d) => new Date(d).toLocaleString('sv-SE', { timeZone: 'Asia/Ulaanbaatar' }).slice(0, 16);

function Card({ card, onChange }) {
  const [amount, setAmount] = useState('');
  const [saving, setSaving] = useState(false);
  const [newDate, setNewDate] = useState(null); // while the last day is being changed
  const { gift } = card;
  const expired = isGiftExpired(gift);
  const value = Number(amount);
  const send = async (fields) => {
    setSaving(true);
    if (await onChange({ orderId: card.orderId, ...fields })) setAmount('');
    setSaving(false);
  };
  return (
    <li className="p-5 text-base">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div className="min-w-0">
          <p className="font-mono text-lg font-bold text-primary">{gift.code}</p>
          <p>Хэнд: <b>{gift.to}</b></p>
          <p className="text-muted-foreground">
            Авсан: {card.customerName}, <a href={`tel:${card.customerPhone}`} className="font-semibold text-primary tabular-nums">{formatPhone(card.customerPhone)}</a> · {when(card.payment.paidAt)}{card.payment.simulated && ' · туршилт'}{card.payment.method === 'salon' && ' · салон дээр'}
          </p>
          {newDate === null ? (
            <p className={`flex flex-wrap items-center gap-x-3 ${expired ? 'font-semibold text-rose-700' : ''}`}>
              {gift.expiresAt ? (expired ? `Хугацаа дууссан: ${gift.expiresAt}` : `${gift.expiresAt} хүртэл хүчинтэй`) : 'Хугацаагүй'}
              <button onClick={() => setNewDate(gift.expiresAt || '')} className="min-h-11 cursor-pointer font-semibold text-primary hover:underline">Хугацаа өөрчлөх</button>
            </p>
          ) : (
            <form onSubmit={async (e) => { e.preventDefault(); await send({ expiresAt: newDate }); setNewDate(null); }} className="mt-2 flex flex-wrap items-center gap-2">
              <input type="date" required aria-label="Сүүлийн өдөр" value={newDate} onChange={(e) => setNewDate(e.target.value)} className={`${adminInput} max-w-48`} />
              <button disabled={saving} className={primaryButton}>Хадгалах</button>
              <button type="button" onClick={() => setNewDate(null)} className={quietButton}>Болих</button>
            </form>
          )}
        </div>
        <p className="sm:text-right">
          <span className="block text-muted-foreground">Үлдэгдэл</span>
          <span className="block text-2xl font-extrabold tabular-nums">{formatMoney(gift.balance)}</span>
          {gift.balance < gift.amount && <span className="text-muted-foreground tabular-nums">анх {formatMoney(gift.amount)}</span>}
        </p>
      </div>
      {gift.uses.length > 0 && (
        <ul className="mt-3 space-y-1">
          {gift.uses.map((u) => (
            <li key={u._id} className="flex flex-wrap items-center gap-x-3 tabular-nums">
              {when(u.at)} <b>−{formatMoney(u.amount)}</b>
              <button disabled={saving} onClick={() => send({ undo: u._id })} className="min-h-11 cursor-pointer font-semibold text-primary hover:underline">Буцаах</button>
            </li>
          ))}
        </ul>
      )}
      {gift.balance > 0 && !expired && (
        <form onSubmit={(e) => { e.preventDefault(); send({ use: value }); }} className="mt-4 flex flex-wrap items-center gap-2">
          <input inputMode="numeric" aria-label="Ашиглах дүн" placeholder="Ашиглах дүн" value={amount && value.toLocaleString()} onChange={(e) => setAmount(e.target.value.replace(/\D/g, '').slice(0, 8))} className={`${adminInput} max-w-48`} />
          <button disabled={saving || !value || value > gift.balance} className={primaryButton}>Хасах</button>
          {value > gift.balance && <span className="font-medium text-rose-700">Үлдэгдлээс их байна</span>}
        </form>
      )}
    </li>
  );
}

export default function AdminGiftsPage() {
  const [cards, setCards] = useState(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [settings, setSettings] = useState(null);
  const [open, setOpen] = useState(''); // 'settings' | 'new'

  const load = useCallback(async () => {
    const res = await adminFetch('/api/admin/gifts').catch(() => null);
    if (res?.success) {
      setCards(res.data);
      setSettings(res.settings);
    }
    setError(res?.success ? '' : res?.error || 'Бэлгийн карт ачаалж чадсангүй');
  }, []);
  useEffect(() => {
    const id = setTimeout(load, 0);
    return () => clearTimeout(id);
  }, [load]);

  const change = async (fields) => {
    const res = await adminFetch('/api/admin/gifts', 'PATCH', fields).catch(() => null);
    setError(res?.success ? '' : res?.error || 'Хадгалж чадсангүй');
    if (res?.success) setCards((list) => list.map((c) => (c.orderId === res.data.orderId ? res.data : c)));
    return !!res?.success;
  };

  const q = plain(query);
  const visible = (cards || []).filter((c) => !q || [c.gift.code, c.gift.to, c.customerName, c.customerPhone, c.orderId].some((v) => plain(v).includes(q)));
  return (
    <>
      <PageHeader title="Бэлгийн карт">
        <button disabled={!settings} onClick={() => setOpen('settings')} className={quietButton}><Settings2 className="h-5 w-5 text-primary" /> Нөхцөл</button>
        <button onClick={() => setOpen('new')} className={primaryButton}><Plus className="h-5 w-5" /> Карт үүсгэх</button>
      </PageHeader>
      {settings && <p className="mt-3 text-base text-muted-foreground">{settings.enabled ? 'Сайтаар зарагдаж байна' : 'Сайтаар зарахгүй байгаа'}, {settings.months ? `${settings.months} сар хүчинтэй` : 'хугацаагүй'}.</p>}
      <div className="mt-5">
        <label className="relative block w-full sm:max-w-md">
          <Search className="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <input type="search" aria-label="Код, нэр, утсаар хайх" placeholder="Код, нэр, утсаар хайх" value={query} onChange={(e) => setQuery(e.target.value)} className={`${adminInput} pl-12`} />
        </label>
      </div>
      <ErrorNote>{error}</ErrorNote>
      <div className="mt-6">
        {!cards && !error && <div className="h-40 animate-pulse rounded-2xl bg-muted" />}
        {cards && !visible.length && <EmptyNote>{cards.length ? 'Ийм карт олдсонгүй' : 'Зарагдсан бэлгийн карт алга'}</EmptyNote>}
        {visible.length > 0 && <ul className={listCard}>{visible.map((c) => <Card key={c.orderId} card={c} onChange={change} />)}</ul>}
      </div>
      {open === 'settings' && <GiftSettingsForm settings={settings} onClose={() => setOpen('')} onSaved={(s) => { setSettings(s); setOpen(''); }} />}
      {open === 'new' && <NewGiftCard onClose={() => setOpen('')} onCreated={(card) => setCards((list) => [card, ...(list || [])])} />}
    </>
  );
}
