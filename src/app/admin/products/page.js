'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { Camera, Plus, Truck } from 'lucide-react';
import AdminNav from '@/components/admin/AdminNav';
import FormDialog, { Field, NumberInput, adminInput } from '@/components/admin/FormDialog';
import ProductPhoto from '@/components/shop/ProductPhoto';
import { adminFetch } from '@/lib/adminFetch';
import { formatMoney } from '@/lib/formatters';
import { shrinkPhoto } from '@/lib/shrinkPhoto';

const TEXTS = ['name', 'brand', 'tagline', 'description', 'size', 'usage', 'notice', 'taxCode'];

function ProductForm({ product, onClose, onSaved }) {
  const [form, setForm] = useState(() => ({
    ...Object.fromEntries(TEXTS.map((k) => [k, product?.[k] || ''])),
    price: product ? String(product.price) : '',
    oldPrice: product?.oldPrice ? String(product.oldPrice) : '',
    stock: product ? String(Math.max(0, product.stock)) : '',
  }));
  const [photo, setPhoto] = useState(null); // { blob, cutout, preview } for a newly chosen file
  const [photoError, setPhotoError] = useState('');
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const text = (key, props) => <input {...props} value={form[key]} onChange={(e) => set(key)(e.target.value)} className={adminInput} />;
  const area = (key, rows) => <textarea rows={rows} value={form[key]} onChange={(e) => set(key)(e.target.value)} className={adminInput} />;

  useEffect(() => () => photo && URL.revokeObjectURL(photo.preview), [photo]);

  const choosePhoto = async (file) => {
    if (!file) return;
    setPhotoError('');
    try {
      const result = await shrinkPhoto(file);
      setPhoto({ ...result, preview: URL.createObjectURL(result.blob) });
    } catch {
      setPhotoError('Энэ зургийг уншиж чадсангүй. JPG эсвэл PNG зураг сонгоно уу.');
    }
  };

  const save = async () => {
    if (!photo && !product?.image) return 'Зургаа оруулна уу';
    if (!form.name.trim()) return 'Барааны нэрээ бичнэ үү';
    if (!form.price) return 'Үнээ бичнэ үү';
    if (!form.stock) return 'Үлдэгдлээ бичнэ үү';

    const body = {
      ...Object.fromEntries(TEXTS.map((k) => [k, form[k]])),
      price: Number(form.price),
      oldPrice: Number(form.oldPrice) || 0,
    };
    // Untouched stock isn't sent: a sale made while this form was open must not be undone
    if (!product || Number(form.stock) !== Math.max(0, product.stock)) body.stock = Number(form.stock);
    if (photo) {
      const uploaded = await adminFetch('/api/admin/products/image', 'POST', photo.blob);
      if (!uploaded.success) return uploaded.error;
      body.image = uploaded.url;
      body.imageCutout = photo.cutout;
    }
    const saved = await adminFetch('/api/admin/products', product ? 'PATCH' : 'POST', product ? { ...body, id: product._id } : body);
    if (!saved.success) return saved.error;
    onSaved();
  };

  const remove = async () => {
    const res = await adminFetch(`/api/admin/products?id=${product._id}`, 'DELETE');
    if (!res.success) return res.error;
    onSaved();
  };

  const image = photo?.preview || product?.image;

  return (
    <FormDialog title={product ? 'Бараа засах' : 'Бараа нэмэх'} onClose={onClose} onSave={save} onDelete={product && remove}>
      <div>
        <label className="group relative flex aspect-[2/1] cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border-2 border-dashed border-border bg-muted text-center focus-within:border-primary hover:border-primary">
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => choosePhoto(e.target.files?.[0])} />
          {image ? (
            <>
              <Image src={image} alt="" fill unoptimized className="object-contain" />
              <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-background px-4 py-2 text-sm font-bold shadow">
                <Camera className="h-4 w-4" /> Солих
              </span>
            </>
          ) : (
            <>
              <Camera className="h-8 w-8 text-primary" />
              <span className="font-bold">Зураг оруулах</span>
              <span className="px-6 text-xs text-muted-foreground">Цагаан дэвсгэртэй зураг хамгийн гоё харагдана</span>
            </>
          )}
        </label>
        {photoError && <p role="alert" className="mt-2 text-sm text-rose-700">{photoError}</p>}
      </div>

      <Field label="Барааны нэр">{text('name', { maxLength: 120 })}</Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Үнэ (₮)"><NumberInput value={form.price} onChange={set('price')} /></Field>
        <Field label="Үлдэгдэл"><NumberInput value={form.stock} onChange={set('stock')} /></Field>
      </div>
      <Field label="Тайлбар">{area('description', 4)}</Field>

      <details open={!!product} className="rounded-2xl border border-border">
        <summary className="cursor-pointer px-4 py-3 font-bold">Нэмэлт мэдээлэл <span className="font-normal text-muted-foreground">(заавал биш)</span></summary>
        <div className="space-y-5 px-4 pt-1 pb-5">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Брэнд">{text('brand', { maxLength: 60, placeholder: 'THALGO' })}</Field>
            <Field label="Хэмжээ">{text('size', { maxLength: 60, placeholder: '50 мл' })}</Field>
          </div>
          <Field label="Хямдралын өмнөх үнэ (₮)" hint="Бичвэл зураастай харагдаж, хямдралын хувь өөрөө гарна."><NumberInput value={form.oldPrice} onChange={set('oldPrice')} /></Field>
          <Field label="Нэг өгүүлбэр танилцуулга">{text('tagline', { maxLength: 160 })}</Field>
          <Field label="Хэрэглэх заавар">{area('usage', 2)}</Field>
          <Field label="Анхааруулга">{area('notice', 2)}</Field>
          <Field label="Татварын ангиллын код (БҮТК)" hint="И-баримтад орно. 7 оронтой кодыг нягтлангаасаа аваарай.">{text('taxCode', { inputMode: 'numeric', maxLength: 7 })}</Field>
        </div>
      </details>
    </FormDialog>
  );
}

function DeliveryForm({ settings, onClose, onSaved }) {
  const [enabled, setEnabled] = useState(settings.deliveryEnabled);
  const [fee, setFee] = useState(String(settings.deliveryFee));
  const save = async () => {
    const res = await adminFetch('/api/admin/shop-settings', 'PUT', { deliveryEnabled: enabled, deliveryFee: Number(fee) || 0 });
    if (!res.success) return res.error;
    onSaved();
  };
  return (
    <FormDialog title="Хүргэлт" onClose={onClose} onSave={save}>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 font-bold">
        <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} className="h-5 w-5 accent-primary" />
        Хүргэлтээр авах боломжтой
      </label>
      {enabled && (
        <Field label="Хүргэлтийн үнэ (₮)" hint="Барааны үнэ дээр нэмэгдэж QPay-ээр төлөгдөнө. 0 бол «Үнэгүй» гэж харагдана.">
          <NumberInput value={fee} onChange={setFee} />
        </Field>
      )}
    </FormDialog>
  );
}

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
    <main className="mx-auto max-w-5xl px-4 py-8">
      <AdminNav />
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-extrabold">Бараа</h1>
        <div className="flex flex-wrap gap-2">
          {data && (
            <button onClick={() => setOpen({ form: 'delivery' })} className="inline-flex h-12 items-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-bold hover:border-primary cursor-pointer">
              <Truck className="h-4 w-4 text-primary" />
              Хүргэлт: {data.settings.deliveryEnabled ? (data.settings.deliveryFee ? formatMoney(data.settings.deliveryFee) : 'үнэгүй') : 'хаалттай'}
            </button>
          )}
          <button onClick={() => setOpen({ form: 'product' })} className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 font-bold text-primary-foreground cursor-pointer">
            <Plus className="h-5 w-5" /> Бараа нэмэх
          </button>
        </div>
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>}

      <ul className="mt-6 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card empty:hidden">
        {data?.products.map((p) => (
          <li key={p._id}>
            <button onClick={() => setOpen({ form: 'product', product: p })} className="flex w-full items-center gap-4 p-3 text-left hover:bg-muted sm:p-4 cursor-pointer">
              <ProductPhoto product={{ ...p, brand: '', oldPrice: 0, available: 1 }} sizes="80px" className="h-16 w-16 shrink-0 rounded-xl sm:h-20 sm:w-20" />
              <span className="min-w-0 flex-1">
                <span className="block font-bold leading-snug">{p.name}</span>
                <span className="mt-1 block text-sm tabular-nums text-muted-foreground">
                  {formatMoney(p.price)}
                  {p.held > 0 && ` · ${p.held} ширхэгийг яг одоо төлж байна`}
                </span>
              </span>
              <span className={`shrink-0 text-right text-sm font-bold tabular-nums ${p.stock <= 0 ? 'text-rose-700' : p.stock <= 3 ? 'text-amber-700' : ''}`}>
                {p.stock <= 0 ? 'Дууссан' : `${p.stock} ширхэг`}
                {p.stock < 0 && <span className="block text-xs">{-p.stock} илүү зарагдсан</span>}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {!data && !error && <div className="mt-6 h-40 animate-pulse rounded-2xl bg-muted" />}
      {data && !data.products.length && (
        <p className="mt-6 rounded-2xl border border-border bg-card p-10 text-center text-muted-foreground">Бараа алга. «Бараа нэмэх» дарж эхний бараагаа оруулаарай.</p>
      )}

      {open?.form === 'product' && <ProductForm product={open.product} onClose={close} onSaved={saved} />}
      {open?.form === 'delivery' && <DeliveryForm settings={data.settings} onClose={close} onSaved={saved} />}
    </main>
  );
}
