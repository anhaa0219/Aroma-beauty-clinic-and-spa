'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, MapPin, Phone } from 'lucide-react';
import EbarimtReceipt from '@/components/booking/EbarimtReceipt';
import OrderLines from '@/components/shop/OrderLines';
import { salonInfo } from '@/lib/data';
import { formatMoney } from '@/lib/formatters';
import { useStoredOrder } from '@/lib/orderStorage';

const Skeleton = () => (
  <div className="mx-auto max-w-lg px-4 py-20"><div className="h-96 animate-pulse rounded-3xl bg-muted" /></div>
);

function SuccessContent() {
  const orderId = useSearchParams().get('orderId') || '';
  const stored = useStoredOrder(orderId);
  if (!stored) return <Skeleton />;
  const { order } = stored;

  if (order?.payment?.status !== 'paid' || !order.items) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="text-2xl font-extrabold">Захиалга олдсонгүй</h1>
        <p className="mt-2 mb-6 text-muted-foreground">
          Төлбөр төлсөн бол {salonInfo.details.bookingPhone} дугаарт залгаж, захиалгын дугаараа хэлнэ үү.
        </p>
        <Link href="/shop" className="inline-flex h-12 items-center rounded-full bg-primary px-7 font-bold text-primary-foreground">
          Бүтээгдэхүүн үзэх
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-12 md:py-16">
      <div className="text-center">
        <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-600" strokeWidth={1.75} />
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-balance">Төлбөр төлөгдлөө</h1>
        <p className="mt-2 text-pretty text-muted-foreground">
          {order.delivery
            ? 'Бид тантай утсаар холбогдож барааг хүргэж өгнө.'
            : 'Салон дээр ирээд захиалгын дугаараа хэлж бараагаа аваарай.'}{' '}
          Дугаарыг имэйлээр тань мөн илгээлээ.
        </p>
      </div>

      <div className="mt-8 rounded-3xl border border-border bg-card p-6 sm:p-8">
        <p className="text-center text-sm text-muted-foreground">Захиалгын дугаар</p>
        <p className="mt-1 mb-6 text-center font-mono text-2xl font-bold text-primary">{order.orderId}</p>
        <OrderLines items={order.items} delivery={order.delivery} />
        <div className="mt-6 mb-6 flex items-baseline justify-between border-t border-border pt-5">
          <span className="text-muted-foreground">Төлсөн дүн</span>
          <span className="text-2xl font-extrabold tabular-nums">{formatMoney(order.price)}</span>
        </div>
        <EbarimtReceipt ebarimt={order.ebarimt} payment={order.payment} />
        <div className="mt-6 space-y-2 text-sm">
          {!order.delivery && <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{salonInfo.details.location}</p>}
          <p className="flex items-center gap-2"><Phone className="h-4 w-4 shrink-0 text-primary" />{salonInfo.details.bookingPhone}</p>
        </div>
      </div>

      <Link href="/shop" className="mt-6 flex h-13 items-center justify-center rounded-full border border-border font-bold hover:bg-muted">
        Бүтээгдэхүүн рүү буцах
      </Link>
    </div>
  );
}

export default function ShopSuccessPage() {
  return (
    <Suspense fallback={<Skeleton />}>
      <SuccessContent />
    </Suspense>
  );
}
