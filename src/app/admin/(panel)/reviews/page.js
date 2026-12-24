'use client';

import { useCallback, useEffect, useState } from 'react';
import { BadgeCheck } from 'lucide-react';
import { adminInput } from '@/components/admin/FormDialog';
import { EmptyNote, ErrorNote, PageHeader, Segmented, listCard, primaryButton, quietButton } from '@/components/admin/ui';
import Stars from '@/components/reviews/Stars';
import { adminFetch } from '@/lib/adminFetch';
import { formatPhone } from '@/lib/loyalty';

const TABS = [
  { key: 'new', label: 'Шинэ', empty: 'Шинэ сэтгэгдэл алга' },
  { key: 'shown', label: 'Нийтэлсэн', empty: 'Нийтэлсэн сэтгэгдэл алга' },
  { key: 'hidden', label: 'Нуусан', empty: 'Нуусан сэтгэгдэл алга' },
];

function Item({ review, onChange }) {
  const [reply, setReply] = useState(null); // null = closed
  const [saving, setSaving] = useState(false);
  const save = async (fields) => {
    setSaving(true);
    if (await onChange(review._id, fields)) setReply(null);
    setSaving(false);
  };
  return (
    <li className="p-5 text-base">
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Stars value={review.stars} className="h-5 w-5" /> <b>{review.stars} од</b>
        <span className="text-muted-foreground">{review.targetName}</span>
      </p>
      {review.text && <p className="mt-2 text-lg leading-relaxed break-words whitespace-pre-line">{review.text}</p>}
      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
        {review.name}
        <a href={`tel:${review.phone}`} className="font-semibold text-primary tabular-nums">{formatPhone(review.phone)}</a>
        {review.verified && <span className="inline-flex items-center gap-1 text-primary"><BadgeCheck className="h-4 w-4" /> Манайхаас авсан</span>}
        <span className="text-sm text-muted-foreground tabular-nums">{review.createdAt.slice(0, 10)}</span>
      </p>
      {review.reply && reply === null && <p className="mt-3 rounded-xl bg-muted p-4 whitespace-pre-line"><b>Танай хариу:</b> {review.reply}</p>}
      {reply !== null && (
        <textarea rows={3} maxLength={1000} autoFocus aria-label="Хариу" value={reply} onChange={(e) => setReply(e.target.value)} className={`${adminInput} mt-3`} />
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {reply !== null ? (
          <>
            <button disabled={saving} onClick={() => save({ reply })} className={primaryButton}>Хариу хадгалах</button>
            <button onClick={() => setReply(null)} className={quietButton}>Болих</button>
          </>
        ) : (
          <>
            {review.status !== 'shown' && <button disabled={saving} onClick={() => save({ status: 'shown' })} className={primaryButton}>Нийтлэх</button>}
            {review.status !== 'hidden' && <button disabled={saving} onClick={() => save({ status: 'hidden' })} className={quietButton}>Нуух</button>}
            <button onClick={() => setReply(review.reply || '')} className={quietButton}>{review.reply ? 'Хариу засах' : 'Хариулах'}</button>
          </>
        )}
      </div>
    </li>
  );
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('new');

  const load = useCallback(async () => {
    const res = await adminFetch('/api/admin/reviews').catch(() => null);
    if (res?.success) setReviews(res.data);
    setError(res?.success ? '' : res?.error || 'Сэтгэгдэл ачаалж чадсангүй');
  }, []);
  useEffect(() => {
    const id = setTimeout(load, 0);
    return () => clearTimeout(id);
  }, [load]);

  const change = async (id, fields) => {
    const res = await adminFetch('/api/admin/reviews', 'PATCH', { id, ...fields }).catch(() => null);
    setError(res?.success ? '' : res?.error || 'Хадгалж чадсангүй');
    if (res?.success) setReviews((list) => list.map((r) => (r._id === id ? res.data : r)));
    return !!res?.success;
  };

  const visible = (reviews || []).filter((r) => r.status === tab);
  return (
    <>
      <PageHeader title="Сэтгэгдэл">
        <Segmented label="Төлөв" options={TABS.map((t) => ({ ...t, count: t.key === 'new' ? (reviews || []).filter((r) => r.status === 'new').length : 0 }))} value={tab} onChange={setTab} />
      </PageHeader>
      <ErrorNote>{error}</ErrorNote>
      <div className="mt-6">
        {!reviews && !error && <div className="h-40 animate-pulse rounded-2xl bg-muted" />}
        {reviews && !visible.length && <EmptyNote>{TABS.find((t) => t.key === tab).empty}</EmptyNote>}
        {visible.length > 0 && <ul className={listCard}>{visible.map((r) => <Item key={r._id} review={r} onChange={change} />)}</ul>}
      </div>
    </>
  );
}
