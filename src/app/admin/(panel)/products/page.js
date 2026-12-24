'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, Truck } from 'lucide-react';
import { DeliveryForm, ProductForm } from '@/components/admin/ProductForms';
import { EmptyNote, ErrorNote, PageHeader, listCard, primaryButton, quietButton } from '@/components/admin/ui';
import ProductPhoto from '@/components/shop/ProductPhoto';
import { adminFetch } from '@/lib/adminFetch';
import { formatMoney } from '@/lib/formatters';

export default function AdminProductsPage() {
  const [data, setData] = useState(null); // { products, settings }
  const [error, setError] = useState('');
  const [open, setOpen] = useState(null); // { form: 'product', product? } | { form: 'delivery' }

  const load = useCallback(async () => {
    try {
      const res = await adminFetch('/api/admin/products');
      if (!res.success) throw new Error(res.error);
      setData({ products: res.data, settings: res.settings });
      setError('');
    } catch (e) {
      setError(e.message || 'Бараа ачаалж чадсангүй');
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(load, 0);
    return () => clearTimeout(id);
  }, [load]);

  const close = () => setOpen(null);
  const saved = () => {
    setOpen(null);
    load();
  };

  return (
    <>
      <PageHeader title="Бараа">
        {data && (
          <button onClick={() => setOpen({ form: 'delivery' })} className={quietButton}>
            <Truck className="h-5 w-5 text-primary" />
            Хүргэлт: {data.settings.deliveryEnabled ? (data.settings.deliveryFee ? formatMoney(data.settings.deliveryFee) : 'үнэгүй') : 'хаалттай'}
          </button>
        )}
        <button onClick={() => setOpen({ form: 'product' })} className={primaryButton}>
          <Plus className="h-5 w-5" /> Бараа нэмэх
        </button>
      </PageHeader>
      <ErrorNote>{error}</ErrorNote>

      <ul className={`mt-6 empty:hidden ${listCard}`}>
        {data?.products.map((p) => (
          <li key={p._id}>
            <button onClick={() => setOpen({ form: 'product', product: p })} className="flex w-full items-center gap-4 p-3 text-left hover:bg-muted sm:p-4 cursor-pointer">
              <ProductPhoto product={{ ...p, brand: '', oldPrice: 0, available: 1 }} sizes="80px" className="h-16 w-16 shrink-0 rounded-xl sm:h-20 sm:w-20" />
              <span className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-bold leading-snug sm:text-lg">{p.name}</span>
                  <span className="mt-1 block text-base tabular-nums text-muted-foreground">
                    {p.price ? formatMoney(p.price) : <b className="text-amber-700">Үнэ оруулаагүй</b>}
                    {p.held > 0 && ` · ${p.held} ширхэгийг яг одоо төлж байна`}
                  </span>
                </span>
                <span className={`shrink-0 text-base sm:text-right font-bold tabular-nums ${p.stock <= 0 ? 'text-rose-700' : p.stock <= 3 ? 'text-amber-700' : ''}`}>
                  {!p.price && p.stock <= 0 ? '' : p.stock <= 0 ? 'Дууссан' : `${p.stock} ширхэг`}
                  {p.stock < 0 && <span className="block text-xs">{-p.stock} илүү зарагдсан</span>}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {!data && !error && <div className="mt-6 h-40 animate-pulse rounded-2xl bg-muted" />}
      {data && !data.products.length && (
        <div className="mt-6"><EmptyNote>Бараа алга. «Бараа нэмэх» дарж эхний бараагаа оруулаарай.</EmptyNote></div>
      )}

      {open?.form === 'product' && <ProductForm product={open.product} onClose={close} onSaved={saved} />}
      {open?.form === 'delivery' && <DeliveryForm settings={data.settings} onClose={close} onSaved={saved} />}
    </>
  );
}
