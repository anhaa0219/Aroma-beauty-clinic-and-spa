'use client';

import { Suspense, useCallback } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import QpayPayment from '@/components/booking/QpayPayment';
import GiftCard from '@/components/gift/GiftCard';
import OrderLines from '@/components/shop/OrderLines';
import { removeFromCart } from '@/lib/cart';
import { storePaidOrder, useStoredOrder } from '@/lib/orderStorage';
import { useT } from '@/components/LangProvider';

const Skeleton = () => (
  <div className="mx-auto max-w-lg px-4 py-20"><div className="h-96 animate-pulse rounded-3xl bg-muted" /></div>
);

function PayContent() {
  const t = useT();
  const router = useRouter();
  const orderId = useSearchParams().get('orderId') || '';
  const stored = useStoredOrder(orderId);
  const { token, order } = stored || {};
  const productId = order?.items?.[0]?.productId;

  const onPaid = useCallback(
    (paidOrder) => {
      storePaidOrder(orderId, paidOrder);
      removeFromCart((paidOrder.items || []).map((i) => i.productId));
      router.replace(`/shop/success?orderId=${encodeURIComponent(orderId)}`);
    },
    [orderId, router]
  );

  if (!stored) return <Skeleton />;
  if (!orderId || !token) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="text-2xl font-extrabold">{t('Төлбөрийн мэдээлэл олдсонгүй')}</h1>
        <p className="mt-2 mb-6 text-muted-foreground">{t('Бараагаа дахин сонгоно уу.')}</p>
        <Link href="/shop" className="inline-flex h-12 items-center rounded-full bg-primary px-7 font-bold text-primary-foreground">{t('Бүтээгдэхүүн үзэх')}</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-10 md:py-14">
      {order?.items && <div className="mb-6">{order.gift ? <GiftCard t={t} {...order.gift} /> : <OrderLines items={order.items} delivery={order.delivery} />}</div>}
      <QpayPayment
        orderId={orderId}
        token={token}
        onPaid={onPaid}
        onRestart={() => router.push(order?.gift ? '/gift' : order?.items?.length > 1 ? '/cart' : productId ? `/shop/${productId}` : '/shop')}
        holdText={t('Энэ хугацаанд төлбөрөө төлнө үү')}
        expiredText={t('15 минутын дотор төлбөр орж ирээгүй тул захиалга цуцлагдлаа. Дахин захиална уу.')}
      />
      <p className="mt-6 text-center text-sm text-muted-foreground">{t('Захиалгын дугаар:')}{' '}<span className="font-mono font-semibold text-foreground">{orderId}</span>
      </p>
    </div>
  );
}

export default function ShopPayPage() {
  return (
    <Suspense fallback={<Skeleton />}>
      <PayContent />
    </Suspense>
  );
}
