'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { Megaphone, Plus } from 'lucide-react';
import FormDialog, { CheckField, Field, adminInput } from '@/components/admin/FormDialog';
import PhotoField from '@/components/admin/PhotoField';
import { EmptyNote, ErrorNote, PageHeader, listCard, primaryButton } from '@/components/admin/ui';
import { adminFetch } from '@/lib/adminFetch';
import { formatDateMn } from '@/lib/formatters';
import { salonNow } from '@/lib/schedule';

function NewsForm({ item, onClose, onSaved }) {
  const [form, setForm] = useState({
    title: item?.title || '',
    text: item?.text || '',
    promo: item ? !!item.promo : true,
    action: item?.action || '',
    endsAt: item?.endsAt || '',
  });
  const [photo, setPhoto] = useState(null);
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const save = async () => {
    if (!form.title.trim()) return 'Гарчгаа бичнэ үү';
    let image = item?.image || '';
    if (photo) {
      const uploaded = await adminFetch('/api/admin/products/image', 'POST', photo.blob);
      if (!uploaded.success) return uploaded.error;
      image = uploaded.url;
    }
    const res = await adminFetch('/api/admin/news', item ? 'PATCH' : 'POST', { ...form, image, id: item?._id });
    if (!res.success) return res.error;
    onSaved();
  };
  const remove = async () => {
    const res = await adminFetch(`/api/admin/news?id=${item._id}`, 'DELETE');
    if (!res.success) return res.error;
    onSaved();
  };

  return (
    <FormDialog title={item ? 'Мэдээ засах' : 'Мэдээ нэмэх'} onClose={onClose} onSave={save} onDelete={item && remove}>
      <Field label="Гарчиг">
        <input value={form.title} maxLength={120} onChange={(e) => set('title')(e.target.value)} className={adminInput} />
      </Field>
      <Field label="Тайлбар">
        <textarea rows={4} value={form.text} maxLength={500} onChange={(e) => set('text')(e.target.value)} className={adminInput} />
      </Field>
      <CheckField checked={form.promo} onChange={set('promo')}><b>Урамшуулал.</b> Энгийн мэдээнээс түрүүлж харагдана.</CheckField>
      <PhotoField current={item?.image} hint="Заавал биш" onChange={setPhoto} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Товч">
          <select value={form.action} onChange={(e) => set('action')(e.target.value)} className={adminInput}>
            <option value="">Товчгүй</option>
            <option value="booking">Цаг захиалах</option>
            <option value="shop">Бүтээгдэхүүн үзэх</option>
            <option value="call">Залгах</option>
          </select>
        </Field>
        <Field label="Дуусах өдөр" hint="Дараа нь сайтаас өөрөө алга болно. Хоосон бол хугацаагүй.">
          <input type="date" value={form.endsAt} onChange={(e) => set('endsAt')(e.target.value)} className={adminInput} />
        </Field>
      </div>
    </FormDialog>
  );
}

export default function AdminNewsPage() {
  const [news, setNews] = useState(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(null); // { item? }

  const load = useCallback(async () => {
    const res = await adminFetch('/api/admin/news').catch(() => null);
    if (res?.success) setNews(res.data);
    setError(res?.success ? '' : res?.error || 'Мэдээ ачаалж чадсангүй');
  }, []);

  useEffect(() => {
    const id = setTimeout(load, 0);
    return () => clearTimeout(id);
  }, [load]);

  const today = salonNow().date;

  return (
    <>
      <PageHeader title="Мэдээ, урамшуулал">
        <button onClick={() => setOpen({})} className={primaryButton}><Plus className="h-5 w-5" /> Мэдээ нэмэх</button>
      </PageHeader>
      <ErrorNote>{error}</ErrorNote>

      <div className="mt-6">
        {!news && !error && <div className="h-40 animate-pulse rounded-2xl bg-muted" />}
        {news?.length === 0 && (
          <EmptyNote>Мэдээ алга. Одоогоор нүүр хуудсанд хямдарсан бараа, Loyalty Member-ийн мэдээлэл өөрөө харагдаж байгаа.</EmptyNote>
        )}
        {news?.length > 0 && (
          <ul className={listCard}>
            {news.map((n) => {
              const ended = n.endsAt && n.endsAt < today;
              return (
                <li key={n._id}>
                  <button onClick={() => setOpen({ item: n })} className="flex w-full cursor-pointer items-center gap-4 p-4 text-left text-base hover:bg-muted/60">
                    <span className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary/10">
                      {n.image ? <Image src={n.image} alt="" fill sizes="64px" className="object-cover" /> : <Megaphone className="h-6 w-6 text-primary" />}
                    </span>
                    <span className={`min-w-0 flex-1 ${ended ? 'text-muted-foreground' : ''}`}>
                      <span className="block leading-snug font-bold">{n.title}</span>
                      <span className="block text-muted-foreground">
                        {n.promo ? 'Урамшуулал' : 'Мэдээ'}
                        {n.endsAt && (ended ? ' · хугацаа дууссан, сайтад харагдахгүй' : ` · ${formatDateMn(n.endsAt)} хүртэл`)}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {open && (
        <NewsForm
          item={open.item}
          onClose={() => setOpen(null)}
          onSaved={() => {
            setOpen(null);
            load();
          }}
        />
      )}
    </>
  );
}
