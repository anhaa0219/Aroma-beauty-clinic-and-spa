'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import AdminNav from '@/components/admin/AdminNav';
import FormDialog, { Field, NumberInput, adminInput } from '@/components/admin/FormDialog';
import { adminFetch } from '@/lib/adminFetch';
import { formatMoney } from '@/lib/formatters';
import { SERVICE_CATEGORIES } from '@/lib/serviceCategories';

function ServiceForm({ service, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: service?.name || '',
    category: service?.category || '',
    price: service?.price ? String(service.price) : '',
    durationMinutes: service ? String(service.durationMinutes) : '60',
    description: service?.description || '',
  });
  const [askPrice, setAskPrice] = useState(!!service && !service.price);
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const save = async () => {
    if (!askPrice && !Number(form.price)) return 'Үнээ бичнэ үү, эсвэл «Үнийг утсаар лавлана» гэснийг сонгоно уу';
    const res = await adminFetch('/api/admin/services', service ? 'PATCH' : 'POST', {
      ...form,
      id: service?.id,
      price: askPrice ? 0 : Number(form.price),
      durationMinutes: Number(form.durationMinutes),
    });
    if (!res.success) return res.error;
    onSaved();
  };

  const remove = async () => {
    const res = await adminFetch(`/api/admin/services?id=${encodeURIComponent(service.id)}`, 'DELETE');
    if (!res.success) return res.error;
    onSaved();
  };

  return (
    <FormDialog title={service ? 'Үйлчилгээ засах' : 'Үйлчилгээ нэмэх'} onClose={onClose} onSave={save} onDelete={service && remove}>
      <Field label="Үйлчилгээний нэр">
        <input value={form.name} maxLength={120} onChange={(e) => set('name')(e.target.value)} className={adminInput} />
      </Field>
      <Field label="Төрөл">
        <select value={form.category} onChange={(e) => set('category')(e.target.value)} className={adminInput}>
          <option value="" disabled>Сонгоно уу</option>
          <optgroup label="Үйлчилгээ хуудас">
            {SERVICE_CATEGORIES.filter((c) => c.page === 'spa').map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
          </optgroup>
          <optgroup label="Клиник хуудас">
            {SERVICE_CATEGORIES.filter((c) => c.page === 'clinic').map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
          </optgroup>
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Үнэ (₮)"><NumberInput value={askPrice ? '' : form.price} disabled={askPrice} onChange={set('price')} /></Field>
        <Field label="Хугацаа (минут)"><NumberInput value={form.durationMinutes} onChange={set('durationMinutes')} /></Field>
      </div>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
        <input type="checkbox" checked={askPrice} onChange={(e) => setAskPrice(e.target.checked)} className="h-5 w-5 shrink-0 accent-primary" />
        <span><b>Үнийг утсаар лавлана.</b> Онлайнаар захиалах боломжгүй, «Залгах» товч гарна.</span>
      </label>
      <Field label="Тайлбар">
        <textarea rows={4} value={form.description} onChange={(e) => set('description')(e.target.value)} className={adminInput} />
      </Field>
      {service && <p className="text-sm text-muted-foreground">Өмнө нь хийгдсэн захиалгууд хуучин нэр, үнээрээ үлдэнэ.</p>}
    </FormDialog>
  );
}

export default function AdminServicesPage() {
  const [services, setServices] = useState(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(null); // { service? }

  const load = useCallback(async () => {
    try {
      const res = await adminFetch('/api/admin/services');
      if (!res.success) throw new Error(res.error);
      setServices(res.data);
      setError('');
    } catch (e) {
      setError(e.message || 'Үйлчилгээ ачаалж чадсангүй');
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(load, 0);
    return () => clearTimeout(id);
  }, [load]);

  const q = query.trim().toLowerCase();
  const groups = SERVICE_CATEGORIES.map((c) => ({
    ...c,
    services: (services || []).filter((s) => s.category === c.key && s.name.toLowerCase().includes(q)),
  })).filter((c) => c.services.length);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <AdminNav />
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-extrabold">Үйлчилгээ</h1>
        <button onClick={() => setOpen({})} className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 font-bold text-primary-foreground cursor-pointer">
          <Plus className="h-5 w-5" /> Үйлчилгээ нэмэх
        </button>
      </div>
      <div className="relative mt-5">
        <Search className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input type="search" aria-label="Үйлчилгээ хайх" placeholder="Нэрээр хайх" value={query} onChange={(e) => setQuery(e.target.value)} className={`${adminInput} pl-11`} />
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>}
      {!services && !error && <div className="mt-6 h-64 animate-pulse rounded-2xl bg-muted" />}
      {services && !groups.length && <p className="mt-6 rounded-2xl border border-border bg-card p-10 text-center text-muted-foreground">Үйлчилгээ олдсонгүй</p>}

      {groups.map((g) => (
        <section key={g.key} className="mt-8">
          <h2 className="mb-3 font-bold">{g.label} <span className="font-normal text-muted-foreground tabular-nums">{g.services.length}</span></h2>
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {g.services.map((s) => (
              <li key={s.id}>
                <button onClick={() => setOpen({ service: s })} className="flex min-h-14 w-full items-center gap-4 px-4 py-3 text-left hover:bg-muted cursor-pointer">
                  <span className="min-w-0 flex-1 font-semibold leading-snug">{s.name}</span>
                  <span className="shrink-0 text-right text-sm tabular-nums">
                    <span className="block font-bold">{s.price ? formatMoney(s.price) : 'Үнэ лавлах'}</span>
                    <span className="text-muted-foreground">{s.durationMinutes} мин</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {open && (
        <ServiceForm
          service={open.service}
          onClose={() => setOpen(null)}
          onSaved={() => {
            setOpen(null);
            load();
          }}
        />
      )}
    </main>
  );
}
