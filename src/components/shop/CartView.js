'use client';

import Link from 'next/link';
import { Check, ShoppingBag, Trash2, Truck } from 'lucide-react';
import AddToCart from '@/components/shop/AddToCart';
import Checkout from '@/components/shop/Checkout';
import ProductPhoto from '@/components/shop/ProductPhoto';
import Quantity from '@/components/shop/Quantity';
import { removeFromCart, setCartQuantity, useCart } from '@/lib/cart';
import { formatMoney } from '@/lib/formatters';
import { MAX_PRODUCT_QUANTITY, deliveryFeeFor } from '@/lib/products';
import { useT } from '@/components/LangProvider';

const SUGGESTIONS = 3;

// How much more until delivery is free
function FreeDelivery({ settings, subtotal }) {
  const t = useT();
  if (!settings.deliveryEnabled || !settings.deliveryFee || !settings.freeDeliveryFrom) return null;
  const left = settings.freeDeliveryFrom - subtotal;
  return (
    <div className="rounded-2xl bg-lilac-soft p-4 sm:p-5">
      <p className="flex items-center gap-2 text-base font-semibold" aria-live="polite">
        {left > 0 ? <Truck className="h-5 w-5 shrink-0 text-violet" /> : <Check className="h-5 w-5 shrink-0 text-violet" />}
        {left > 0 ? t('Дахиад {0}-ийн бараа нэмбэл хүргэлт үнэгүй', formatMoney(left)) : t('Хүргэлт үнэгүй боллоо')}
      </p>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white">
        <div className="h-full rounded-full bg-violet transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${Math.min(100, (subtotal / settings.freeDeliveryFrom) * 100)}%` }} />
      </div>
    </div>
  );
}

export default function CartView({ products, settings }) {
  const t = useT();
  const cart = useCart();
  if (!cart) return <div className="mt-8 h-96 animate-pulse rounded-3xl bg-muted" />;

  // Products removed from the shop drop out by themselves
  const lines = cart.flatMap((l) => {
    const product = products.find((p) => p.id === l.id);
    return product ? [{ product, quantity: Math.min(l.quantity, product.available) }] : [];
  });
  const buying = lines.filter((l) => l.quantity > 0);
  const subtotal = buying.reduce((sum, l) => sum + l.product.price * l.quantity, 0);

  if (!lines.length) {
    return (
      <div className="mt-8 flex flex-col items-center rounded-3xl bg-lilac-soft px-6 py-20 text-center">
        <ShoppingBag className="h-10 w-10 text-violet" />
        <p className="mt-4 text-xl font-bold">{t('Сагс хоосон байна')}</p>
        <Link href="/shop" className="mt-6 inline-flex h-13 items-center rounded-full bg-primary px-7 text-lg font-bold text-primary-foreground hover:bg-primary/90">{t('Бүтээгдэхүүн үзэх')}</Link>
      </div>
    );
  }

  // Something that fits: when delivery is almost free, the cheapest ones that reach it come first
  const missing = deliveryFeeFor(settings, subtotal) && settings.freeDeliveryFrom ? settings.freeDeliveryFrom - subtotal : 0;
  const suggestions = products
    .filter((p) => p.available && !lines.some((l) => l.product.id === p.id))
    .sort((a, b) => (b.price >= missing) - (a.price >= missing) || a.price - b.price)
    .slice(0, SUGGESTIONS);

  return (
    <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
      <div>
        <FreeDelivery settings={settings} subtotal={subtotal} />
        <ul className="divide-y divide-border">
          {lines.map(({ product, quantity }) => (
            <li key={product.id} className="flex gap-4 py-5">
              <Link href={`/shop/${product.id}`} className="shrink-0"><ProductPhoto product={{ ...product, oldPrice: 0, available: 1 }} sizes="96px" className="h-24 w-24 rounded-2xl" /></Link>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <Link href={`/shop/${product.id}`} className="pt-1 text-base leading-snug font-bold text-pretty hover:text-primary sm:text-lg">{t(product.name)}</Link>
                  <button type="button" onClick={() => removeFromCart([product.id])} aria-label={t('{0}: сагснаас хасах', t(product.name))} className="-mt-1 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"><Trash2 className="h-5 w-5" /></button>
                </div>
                {quantity ? (
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <Quantity value={quantity} max={Math.min(MAX_PRODUCT_QUANTITY, product.available)} onChange={(q) => setCartQuantity(product.id, q)} />
                    <b className="text-lg tabular-nums">{formatMoney(product.price * quantity)}</b>
                  </div>
                ) : (
                  <p className="mt-2 text-base font-semibold text-muted-foreground">{t('Дууссан')}</p>
                )}
              </div>
            </li>
          ))}
        </ul>

        {suggestions.length > 0 && (
          <section className="mt-4 border-t border-border pt-8">
            <h2 className="font-display text-2xl">{t('Хамт авахад тохиромжтой')}</h2>
            <ul className="mt-4 grid grid-cols-2 gap-4 max-sm:[&>*:nth-child(3)]:hidden sm:grid-cols-3">
              {suggestions.map((p) => (
                <li key={p.id} className="relative">
                  <Link href={`/shop/${p.id}`} className="group block">
                    <ProductPhoto product={p} sizes="220px" className="aspect-square rounded-2xl" />
                    <span className="mt-3 block text-base leading-snug font-semibold text-pretty">{t(p.name)}</span>
                    <span className="mt-1 block font-bold text-primary tabular-nums">{formatMoney(p.price)}</span>
                  </Link>
                  <div className="pointer-events-none absolute inset-x-0 top-0 flex aspect-square items-end justify-end p-2"><AddToCart product={p} round className="pointer-events-auto" /></div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {buying.length > 0 && (
        <div className="rounded-3xl bg-muted p-5 sm:p-7 lg:sticky lg:top-28">
          <p className="mb-5 flex items-baseline justify-between gap-3 text-lg">{t('Барааны дүн')} <b className="text-2xl font-extrabold tabular-nums">{formatMoney(subtotal)}</b></p>
          <Checkout items={buying.map((l) => ({ productId: l.product.id, quantity: l.quantity }))} subtotal={subtotal} settings={settings} />
        </div>
      )}
    </div>
  );
}
