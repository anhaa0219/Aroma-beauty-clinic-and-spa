'use client';

import { useState } from 'react';
import FormDialog, { Field, NumberInput, adminInput } from '@/components/admin/FormDialog';
import PhotoField from '@/components/admin/PhotoField';
import { SHOP_GROUPS, shopGroupOf } from '@/lib/products';
import { adminFetch } from '@/lib/adminFetch';

const TEXTS = ['name', 'brand', 'tagline', 'description', 'size', 'usage', 'notice', 'taxCode'];

export function ProductForm({ product, onClose, onSaved }) {
  const [form, setForm] = useState(() => ({
    ...Object.fromEntries(TEXTS.map((k) => [k, product?.[k] || ''])),
    price: product?.price ? String(product.price) : '',
    oldPrice: product?.oldPrice ? String(product.oldPrice) : '',
    stock: product ? String(Math.max(0, product.stock)) : '',
  }));
  const [photo, setPhoto] = useState(null); // { blob, cutout } for a newly chosen file
  const [group, setGroup] = useState(product ? shopGroupOf(product.brand) : '');
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const text = (key, props) => <input {...props} value={form[key]} onChange={(e) => set(key)(e.target.value)} className={adminInput} />;
  const area = (key, rows) => <textarea rows={rows} value={form[key]} onChange={(e) => set(key)(e.target.value)} className={adminInput} />;

  const save = async () => {
    if (!photo && !product?.image) return 'Зургаа оруулна уу';
    if (!form.name.trim()) return 'Барааны нэрээ бичнэ үү';
    if (!group) return 'Брэндээ сонгоно уу';
    if (!form.stock) return 'Үлдэгдлээ бичнэ үү';

    const body = {
      ...Object.fromEntries(TEXTS.map((k) => [k, form[k]])),
      price: Number(form.price) || 0,
      oldPrice: Number(form.oldPrice) || 0,
      brand: SHOP_GROUPS.find((g) => g.key === group).brand || form.brand,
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

  return (
    <FormDialog title={product ? 'Бараа засах' : 'Бараа нэмэх'} onClose={onClose} onSave={save} onDelete={product && remove}>
      <PhotoField current={product?.image} hint="Цагаан дэвсгэртэй зураг хамгийн гоё харагдана" onChange={setPhoto} />

      <fieldset>
        <legend className="mb-1.5 text-sm font-bold">Брэнд</legend>
        <div className="flex flex-wrap gap-2">
          {SHOP_GROUPS.map((g) => (
            <button
              key={g.key}
              type="button"
              aria-pressed={group === g.key}
              onClick={() => {
                setGroup(g.key);
                if (g.key === 'other' && shopGroupOf(form.brand) !== 'other') set('brand')('');
              }}
              className={`h-12 cursor-pointer rounded-full border px-5 text-base font-bold ${group === g.key ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card hover:border-primary'}`}
            >
              {g.label}
            </button>
          ))}
        </div>
        {group === 'other' && <div className="mt-3">{text('brand', { maxLength: 60, placeholder: 'Брэндийн нэр (заавал биш)', 'aria-label': 'Брэндийн нэр' })}</div>}
      </fieldset>
      <Field label="Барааны нэр">{text('name', { maxLength: 120 })}</Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Үнэ (₮)" hint="Хоосон бол «Үнэ лавлах» гэж гарна."><NumberInput value={form.price} onChange={set('price')} /></Field>
        <Field label="Үлдэгдэл"><NumberInput value={form.stock} onChange={set('stock')} /></Field>
      </div>
      <Field label="Тайлбар">{area('description', 4)}</Field>

      <details open={!!product} className="rounded-2xl border border-border">
        <summary className="cursor-pointer px-4 py-3 font-bold">Нэмэлт мэдээлэл <span className="font-normal text-muted-foreground">(заавал биш)</span></summary>
        <div className="space-y-5 px-4 pt-1 pb-5">
          <Field label="Хэмжээ">{text('size', { maxLength: 60, placeholder: '50 мл' })}</Field>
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
  const [freeFrom, setFreeFrom] = useState(settings.freeDeliveryFrom ? String(settings.freeDeliveryFrom) : '');
  const save = async () => {
    const res = await adminFetch('/api/admin/shop-settings', 'PUT', { deliveryEnabled: enabled, deliveryFee: Number(fee) || 0, freeDeliveryFrom: Number(freeFrom) || 0 });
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
        <>
          <Field label="Хүргэлтийн үнэ (₮)" hint="Барааны үнэ дээр нэмэгдэж QPay-ээр төлөгдөнө. 0 бол «Үнэгүй» гэж харагдана.">
            <NumberInput value={fee} onChange={setFee} />
          </Field>
          <Field label="Хэдээс дээш бол үнэгүй хүргэх вэ? (₮)" hint="Барааны нийт дүн үүнд хүрвэл хүргэлт үнэгүй болно. Хоосон бол үргэлж төлбөртэй.">
            <NumberInput value={freeFrom} onChange={setFreeFrom} />
          </Field>
        </>
      )}
    </FormDialog>
  );
}
