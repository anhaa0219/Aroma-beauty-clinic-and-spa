'use client';

import { useCallback, useEffect, useState } from 'react';
import { EmptyNote, ErrorNote, PageHeader, Segmented, listCard, primaryButton, quietButton } from '@/components/admin/ui';
import { adminFetch } from '@/lib/adminFetch';
import { formatDateMn, formatMoney } from '@/lib/formatters';
import { formatPhone } from '@/lib/loyalty';

const TABS = [
  { key: 'due', label: 'Буцаах' },
  { key: 'done', label: 'Буцаасан' },
];
const when = (d) => new Date(d).toLocaleString('sv-SE', { timeZone: 'Asia/Ulaanbaatar' }).slice(0, 16);

export default function AdminRefundsPage() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('due');
  const [confirming, setConfirming] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const res = await adminFetch('/api/admin/refunds').catch(() => null);
    if (res?.success) setOrders(res.data);
    setError(res?.success ? '' : res?.error || 'Буцаалт ачаалж чадсангүй');
  }, []);
  useEffect(() => {
    const id = setTimeout(load, 0);
    return () => clearTimeout(id);
  }, [load]);

  const mark = async (orderId, done) => {
    setSaving(true);
    const res = await adminFetch('/api/admin/refunds', 'PATCH', { orderId, done }).catch(() => null);
    setError(res?.success ? '' : res?.error || 'Хадгалж чадсангүй');
    if (res?.success) setOrders((list) => list.map((o) => (o.orderId === orderId ? res.data : o)));
    setConfirming('');
    setSaving(false);
  };

  const due = (orders || []).filter((o) => o.refund.status === 'due');
  const visible = tab === 'due' ? due : (orders || []).filter((o) => o.refund.status === 'done');
  return (
    <>
      <PageHeader title="Мөнгө буцаалт">
        <Segmented label="Төлөв" options={TABS.map((t) => ({ ...t, count: t.key === 'due' ? due.length : 0 }))} value={tab} onChange={setTab} />
      </PageHeader>
      <p className="mt-3 max-w-prose text-base text-muted-foreground">
        Сайт өөрөө мөнгө шилжүүлэхгүй. QPay merchant эсвэл банкны апп-аараа буцаагаад «Буцаасан» гэж дарна.
      </p>
      <ErrorNote>{error}</ErrorNote>
      <div className="mt-6">
        {!orders && !error && <div className="h-40 animate-pulse rounded-2xl bg-muted" />}
        {orders && !visible.length && <EmptyNote>{tab === 'due' ? 'Буцаах мөнгө алга' : 'Буцаасан мөнгө алга'}</EmptyNote>}
        {visible.length > 0 && (
          <ul className={listCard}>
            {visible.map((o) => (
              <li key={o.orderId} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-6">
                <div className="min-w-0 flex-1 space-y-1 text-base">
                  <p className="text-lg leading-snug font-bold">{o.customerName}{o.customerPhone && <>, <a href={`tel:${o.customerPhone}`} className="whitespace-nowrap text-primary tabular-nums">{formatPhone(o.customerPhone)}</a></>}</p>
                  <p>{o.summary || o.serviceName}{o.date && ` · ${formatDateMn(o.date)}, ${o.time}`}</p>
                  {o.ebarimt?.status === 'issued' && <p className="text-amber-800">И-баримт гарсан. Баримтыг нь бас буцаана уу.</p>}
                  <p className="text-sm break-words text-muted-foreground tabular-nums">
                    {o.orderId} · төлсөн {when(o.payment.paidAt)}{o.payment.simulated && ' · туршилт'}
                    {o.payment.paymentId && <span className="block">QPay төлбөрийн дугаар: {o.payment.paymentId}</span>}
                    {o.refund.doneAt && <span className="block">Буцаасан: {when(o.refund.doneAt)}</span>}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 sm:flex-col sm:items-end">
                  <p className="text-xl font-extrabold tabular-nums">{formatMoney(o.refund.amount)}</p>
                  {tab === 'done' ? (
                    <button disabled={saving} onClick={() => mark(o.orderId, false)} className={quietButton}>Болиулах</button>
                  ) : confirming === o.orderId ? (
                    <div className="flex gap-2">
                      <button disabled={saving} onClick={() => setConfirming('')} className={quietButton}>Болих</button>
                      <button disabled={saving} onClick={() => mark(o.orderId, true)} className={primaryButton}>Тийм, буцаасан</button>
                    </div>
                  ) : (
                    <button onClick={() => setConfirming(o.orderId)} className={primaryButton}>Буцаасан</button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
