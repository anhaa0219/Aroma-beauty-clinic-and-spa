'use client';

import { Suspense, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Building2, Calendar, Clock } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import QpayPayment from '@/components/booking/QpayPayment';
import { formatDate } from '@/lib/formatters';
import { storePaidOrder, useStoredOrder } from '@/lib/orderStorage';
import { serializeItems } from '@/lib/schedule';
import { itemsText } from '@/lib/i18n';
import { useT } from '@/components/LangProvider';

const Skeleton = () => (
  <div className="mx-auto max-w-lg px-4 py-20"><div className="h-96 animate-pulse rounded-3xl bg-muted" /></div>
);

function PayContent() {
  const t = useT();
  const router = useRouter();
  const orderId = useSearchParams().get('orderId') || '';
  const stored = useStoredOrder(orderId);
  const { token, order: booking } = stored || {};
  // Hold ran out: keep the treatments, only the time has to be chosen again
  const restartUrl = booking?.items?.length ? `/booking?items=${serializeItems(booking.items)}` : '/booking';

  const onPaid = useCallback(
    (paidBooking) => {
      storePaidOrder(orderId, paidBooking);
      router.replace(`/booking/success?orderId=${encodeURIComponent(orderId)}`);
    },
    [orderId, router]
  );

  if (!stored) return <Skeleton />;
  if (!orderId || !token) {
    return (
      <div className="max-w-xl mx-auto py-24 px-4 text-center">
        <h2 className="text-2xl font-extrabold text-foreground mb-2">{t('Төлбөрийн мэдээлэл олдсонгүй')}</h2>
        <p className="text-muted-foreground mb-6">{t('Захиалгаа шинээр эхлүүлнэ үү.')}</p>
        <button
          onClick={() => router.push('/booking')}
          className="px-6 py-3 rounded-2xl bg-primary text-primary-foreground font-bold hover:opacity-90"
        >{t('Цаг захиалах')}</button>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto py-10 md:py-14 px-4 text-foreground">
      {booking && (
        <div className="mb-6 text-center">
          <p className="text-sm text-muted-foreground">{itemsText(booking, t)}</p>
          <p className="flex items-center justify-center gap-4 mt-1 font-semibold">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-primary" /> {formatDate(booking.date, t.lang)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-primary" /> {booking.time}
            </span>
          </p>
          {booking.ebarimt?.type === 'COMPANY' && (
            <p className="inline-flex items-center gap-1.5 mt-2 text-xs font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
              <Building2 className="w-3.5 h-3.5" />{' '}{t('И-баримт:')}{' '}{t('Байгууллага {0}', booking.ebarimt.register)}
            </p>
          )}
        </div>
      )}
      <QpayPayment orderId={orderId} token={token} onPaid={onPaid} onRestart={() => router.push(restartUrl)} />
      <p className="text-center text-xs text-muted-foreground mt-6">{t('Захиалгын дугаар:')}{' '}<span className="font-mono font-semibold text-foreground">{orderId}</span>
      </p>
    </div>
  );
}

export default function PayPage() {
  return (
    <div className="w-full flex flex-col min-h-screen">
      <Navbar />
      <main className="grow">
        <Suspense fallback={<Skeleton />}>
          <PayContent />
        </Suspense>
      </main>
    </div>
  );
}
