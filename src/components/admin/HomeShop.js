'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, Store, Truck } from 'lucide-react';
import { ProductForm } from '@/components/admin/ProductForms';
import { ErrorNote, listCard } from '@/components/admin/ui';
import ProductPhoto from '@/components/shop/ProductPhoto';
import useShopOrders from '@/hooks/useShopOrders';
import { adminFetch } from '@/lib/adminFetch';
import { formatMoney } from '@/lib/formatters';
import { formatPhone } from '@/lib/loyalty';

const empty = 'rounded-2xl border border-border bg-card px-5 py-6 text-base text-muted-foreground';

/** The shop side of the admin home: product orders to hand over, and what is left in stock. */
export default function HomeShop() {
  const { orders, error, saving, setStatus } = useShopOrders();
  const [products, setProducts] = useState(null);
  const [productError, setProductError] = useState('');
  const [form, setForm] = useState(null); // { product? } while the add/edit window is open

  const loadProducts = useCallback(async () => {
    const res = await adminFetch('/api/admin/products').catch(() => null);
    if (res?.success) setProducts(res.data);
    setProductError(res?.success ? '' : 'Бараа ачаалж чадсангүй');
  }, []);

  // Again whenever the orders refresh: a sale lowers the stock
  useEffect(() => {
    const id = setTimeout(loadProducts, 0);
    return () => clearTimeout(id);
  }, [loadProducts, orders]);

  const waiting = (orders || []).filter((o) => o.status === 'Pending');

  return (
    <div className="grid min-w-0 gap-x-8 gap-y-8 md:grid-cols-2 xl:grid-cols-1">
      <section className="min-w-0">
        <h2 className="mb-3 flex min-h-12 items-center text-xl font-extrabold">
          Өгөх бараа {waiting.length > 0 && <span className="ml-3 text-base font-medium text-muted-foreground">{waiting.length}</span>}
        </h2>
        {!orders && !error && <div className="h-24 animate-pulse rounded-2xl bg-muted" />}
        {orders && !waiting.length && <p className={empty}>Одоогоор алга</p>}
        {waiting.length > 0 && (
          <ul className={listCard}>
            {waiting.map((o) => (
              <li key={o.orderId} className="space-y-1 p-4 text-base">
                {o.items.map((i) => (
                  <p key={i.productId} className="leading-snug font-bold">{i.name}{i.quantity > 1 && ` ×${i.quantity}`}</p>
                ))}
                <p>{o.customerName}, <a href={`tel:${o.customerPhone}`} className="font-semibold whitespace-nowrap text-primary tabular-nums">{formatPhone(o.customerPhone)}</a></p>
                <p className="flex items-start gap-2">
                  {o.delivery ? <Truck className="mt-1 h-4 w-4 shrink-0 text-primary" /> : <Store className="mt-1 h-4 w-4 shrink-0 text-primary" />}
                  {o.delivery ? `Хүргэнэ: ${o.delivery.address}` : 'Салоноос авна'}
                </p>
                <div className="flex items-center justify-between gap-3 pt-2">
                  <span className="text-sm font-semibold text-muted-foreground">{o.orderId}</span>
                  <button
                    onClick={() => setStatus(o.orderId, 'Completed')}
                    disabled={saving === o.orderId}
                    className="h-11 cursor-pointer rounded-full border border-primary/40 px-4 font-bold text-primary hover:bg-primary hover:text-primary-foreground disabled:opacity-50"
                  >
                    Өглөө
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <ErrorNote>{error}</ErrorNote>
      </section>

      <section className="min-w-0">
        <div className="mb-3 flex min-h-12 items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold">Барааны үлдэгдэл</h2>
          <button onClick={() => setForm({})} className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full px-3 text-base font-bold text-primary hover:bg-primary/10">
            <Plus className="h-5 w-5" /> Нэмэх
          </button>
        </div>
        {!products && !productError && <div className="h-24 animate-pulse rounded-2xl bg-muted" />}
        {products?.length === 0 && <p className={empty}>Бараа алга. «Нэмэх» дарж оруулаарай.</p>}
        {products?.length > 0 && (
          <ul className={listCard}>
            {products.map((p) => (
              <li key={p._id}>
                <button onClick={() => setForm({ product: p })} className="flex w-full cursor-pointer items-center gap-3 p-3 text-left text-base hover:bg-muted/60">
                  <ProductPhoto product={{ ...p, brand: '', oldPrice: 0, available: 1 }} sizes="56px" className="h-14 w-14 shrink-0 rounded-xl" />
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 leading-snug font-semibold">{p.name}</span>
                    <span className="block text-muted-foreground tabular-nums">{p.price ? formatMoney(p.price) : <b className="text-amber-700">Үнэ оруулаагүй</b>}</span>
                  </span>
                  <span className={`shrink-0 font-bold tabular-nums ${p.stock <= 0 ? 'text-rose-700' : p.stock <= 3 ? 'text-amber-700' : ''}`}>
                    {!p.price && p.stock <= 0 ? '' : p.stock <= 0 ? 'Дууссан' : `${p.stock} ш`}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <ErrorNote>{productError}</ErrorNote>
      </section>

      {form && (
        <ProductForm
          product={form.product}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null);
            loadProducts();
          }}
        />
      )}
    </div>
  );
}
