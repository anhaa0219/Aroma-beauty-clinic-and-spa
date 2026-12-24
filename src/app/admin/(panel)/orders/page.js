'use client';

import { useState } from 'react';
import { Store, Truck } from 'lucide-react';
import CancelPaid from '@/components/admin/CancelPaid';
import { EmptyNote, ErrorNote, PageHeader, Segmented, listCard, primaryButton, quietButton } from '@/components/admin/ui';
import useShopOrders from '@/hooks/useShopOrders';
import { formatMoney } from '@/lib/formatters';
import { formatPhone } from '@/lib/loyalty';
import { pendingReceiptText } from '@/lib/ebarimt';

const TABS = [
  { key: 'Pending', label: 'Шинэ' },
  { key: 'Completed', label: 'Өгсөн' },
  { key: 'Cancelled', label: 'Цуцалсан' },
];

export default function AdminOrdersPage() {
  const { orders, error, saving, setStatus } = useShopOrders();
  const [tab, setTab] = useState('Pending');
  const [cancelling, setCancelling] = useState('');
  const visible = (orders || []).filter((o) => o.status === tab);

  const count = (status) => (orders || []).filter((o) => o.status === status).length;

  return (
    <>
      <PageHeader title="Барааны захиалга">
        <Segmented label="Төлөв" options={TABS.map((t) => ({ ...t, count: t.key === 'Pending' ? count(t.key) : 0 }))} value={tab} onChange={setTab} />
      </PageHeader>
      <ErrorNote>{error}</ErrorNote>

      <div className="mt-6">
        {!orders && !error && <div className="h-40 animate-pulse rounded-2xl bg-muted" />}
        {orders && !visible.length && <EmptyNote>{tab === 'Pending' ? 'Шинэ захиалга алга' : tab === 'Completed' ? 'Хүлээлгэж өгсөн захиалга алга' : 'Цуцалсан захиалга алга'}</EmptyNote>}
        {visible.length > 0 && (
          <ul className={listCard}>
            {visible.map((o) => (
              <li key={o.orderId} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-6">
                <div className="min-w-0 flex-1 space-y-1 text-base">
                  {o.items.map((i) => (
                    <p key={i.productId} className="text-lg leading-snug font-bold">{i.name}{i.quantity > 1 && ` ×${i.quantity}`}</p>
                  ))}
                  <p>
                    {o.customerName}, <a href={`tel:${o.customerPhone}`} className="font-semibold whitespace-nowrap text-primary tabular-nums">{formatPhone(o.customerPhone)}</a>
                  </p>
                  <p className="flex items-start gap-2">
                    {o.delivery ? <Truck className="mt-1 h-4 w-4 shrink-0 text-primary" /> : <Store className="mt-1 h-4 w-4 shrink-0 text-primary" />}
                    {o.delivery ? `Хүргэнэ: ${o.delivery.address}` : 'Салоноос авна'}
                  </p>
                  {o.payment.paidLate && <p className="font-semibold text-amber-800">Хугацаа дууссаны дараа төлсөн. Үлдэгдлээ шалгана уу.</p>}
                  {!o.payment.simulated && o.ebarimt && o.ebarimt.status !== 'issued' && <p className="text-amber-800">И-баримт {pendingReceiptText(o.ebarimt)}</p>}
                  <p className="text-sm text-muted-foreground tabular-nums">
                    {o.orderId} · {new Date(o.payment.paidAt).toLocaleString('sv-SE', { timeZone: 'Asia/Ulaanbaatar' }).slice(0, 16)}
                    {o.payment.simulated && ' · туршилт'}
                  </p>
                </div>
                {cancelling === o.orderId && o.status === 'Pending' ? (
                  <div className="rounded-2xl bg-muted p-4 sm:max-w-sm">
                    <CancelPaid
                      amount={o.payment.paidAmount || o.price}
                      restock
                      busy={saving === o.orderId}
                      onBack={() => setCancelling('')}
                      onCancel={(choice) => setStatus(o.orderId, 'Cancelled', choice)}
                    />
                  </div>
                ) : (
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 sm:flex-col sm:items-end">
                  <p className="text-xl font-extrabold tabular-nums">{formatMoney(o.price)}</p>
                  {o.status === 'Cancelled' ? (
                    <p className="text-base font-semibold">{{ due: 'Мөнгө буцаах үлдсэн', done: 'Мөнгө буцаасан' }[o.refund?.status] || 'Мөнгө буцаахгүй'}</p>
                  ) : (
                  <button
                    onClick={() => setStatus(o.orderId, o.status === 'Pending' ? 'Completed' : 'Pending')}
                    disabled={saving === o.orderId}
                    className={o.status === 'Pending' ? primaryButton : quietButton}
                  >
                    {o.status === 'Pending' ? 'Хүлээлгэн өгсөн' : 'Өгөөгүй болгох'}
                  </button>
                  )}
                  {o.status === 'Pending' && <button onClick={() => setCancelling(o.orderId)} className="h-11 cursor-pointer rounded-full px-4 text-base font-bold text-rose-700 hover:bg-rose-50">Цуцлах</button>}
                </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
