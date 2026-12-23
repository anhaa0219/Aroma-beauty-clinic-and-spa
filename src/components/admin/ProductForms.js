'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Camera } from 'lucide-react';
import FormDialog, { Field, NumberInput, adminInput } from '@/components/admin/FormDialog';
import { adminFetch } from '@/lib/adminFetch';
import { shrinkPhoto } from '@/lib/shrinkPhoto';

const TEXTS = ['name', 'brand', 'tagline', 'description', 'size', 'usage', 'notice', 'taxCode'];

export function ProductForm({ product, onClose, onSaved }) {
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

export function DeliveryForm({ settings, onClose, onSaved }) {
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
