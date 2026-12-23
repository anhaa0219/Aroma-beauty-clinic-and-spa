'use client';

import { useCallback, useEffect, useState } from 'react';
import { MapPin, Phone, Truck } from 'lucide-react';
import AdminNav from '@/components/admin/AdminNav';
import { formatMoney } from '@/lib/formatters';
import { formatPhone } from '@/lib/loyalty';

const REFRESH_MS = 30_000;
const TABS = [
  { status: 'Pending', label: 'Шинэ' },
  { status: 'Completed', label: 'Өгсөн' },
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState(null);
  const [tab, setTab] = useState('Pending');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState('');

  const load = useCallback(async () => {
    try {
      const data = await (await fetch('/api/admin/orders')).json();
      if (!data.success) throw new Error(data.error);
      setOrders(data.data);
      setError('');
    } catch {
      setError('Захиалга ачаалж чадсангүй. Хуудсаа дахин ачаална уу.');
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(load, 0);
    const timer = setInterval(load, REFRESH_MS);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [load]);

  const setStatus = async (orderId, status) => {
    setSaving(orderId);
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, status }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setOrders((list) => list.map((o) => (o.orderId === orderId ? data.data : o)));
      setError('');
    } catch {
      setError('Хадгалж чадсангүй. Дахин оролдоно уу.');
    } finally {
      setSaving('');
    }
  };

  const visible = (orders || []).filter((o) => o.status === tab);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <AdminNav />
      <h1 className="mt-6 text-3xl font-extrabold">Бүтээгдэхүүний захиалга</h1>
      <p className="mt-1 text-muted-foreground">Төлбөр нь төлөгдсөн захиалгууд. Барааг өгсний дараа тэмдэглэнэ.</p>

      <div className="mt-6 flex gap-2">
        {TABS.map((t) => (
          <button
            key={t.status}
            onClick={() => setTab(t.status)}
            aria-pressed={tab === t.status}
            className={`min-h-11 rounded-full px-5 text-sm font-bold cursor-pointer ${tab === t.status ? 'bg-primary text-primary-foreground' : 'bg-card border border-border'}`}
          >
            {t.label} <span className="tabular-nums opacity-80">{(orders || []).filter((o) => o.status === t.status).length}</span>
          </button>
        ))}
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>}

      <ul className="mt-5 space-y-3">
        {!orders && !error && <li className="h-28 animate-pulse rounded-2xl bg-muted" />}
        {orders && !visible.length && <li className="rounded-2xl border border-border bg-card p-8 text-center text-muted-foreground">Захиалга алга</li>}
        {visible.map((o) => (
          <li key={o.orderId} className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <p className="text-lg font-bold">{o.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}</p>
              <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                <span className="font-semibold">{o.customerName}</span>
                {o.customerEmail && <a href={`mailto:${o.customerEmail}`} className="text-primary">{o.customerEmail}</a>}
                <a href={`tel:${o.customerPhone}`} className="inline-flex items-center gap-1 text-primary"><Phone className="h-3.5 w-3.5" />{formatPhone(o.customerPhone)}</a>
              </p>
              <p className="mt-2 flex items-start gap-1.5 text-sm">
                {o.delivery ? <Truck className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> : <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />}
                {o.delivery ? <span><b>Хүргэлт:</b> {o.delivery.address}</span> : 'Салон дээрээс авна'}
              </p>
              {o.payment.paidLate && (
                <p className="mt-1 text-sm font-semibold text-amber-800">Төлбөр хугацаа дууссаны дараа орсон. Үлдэгдлээ шалгана уу.</p>
              )}
              {!o.payment.simulated && o.ebarimt && (
                <p className={`mt-1 text-sm ${o.ebarimt.status === 'issued' ? 'text-emerald-700' : 'font-semibold text-amber-800'}`}>
                  {o.ebarimt.status === 'issued' ? 'И-баримт гарсан' : 'И-баримт хараахан гараагүй, автоматаар дахин оролдоно'}
                </p>
              )}
              <p className="mt-2 text-xs text-muted-foreground">
                <span className="font-mono">{o.orderId}</span> · {new Date(o.payment.paidAt).toLocaleString('sv-SE', { timeZone: 'Asia/Ulaanbaatar' }).slice(0, 16)}
                {o.payment.simulated && ' · туршилтын төлбөр'}
              </p>
            </div>
            <p className="text-xl font-extrabold tabular-nums">{formatMoney(o.price)}</p>
            <button
              onClick={() => setStatus(o.orderId, o.status === 'Pending' ? 'Completed' : 'Pending')}
              disabled={saving === o.orderId}
              className={`min-h-11 rounded-full px-5 text-sm font-bold disabled:opacity-60 cursor-pointer ${o.status === 'Pending' ? 'bg-primary text-primary-foreground' : 'border border-border'}`}
            >
              {o.status === 'Pending' ? 'Хүлээлгэн өгсөн' : 'Буцаах'}
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
