'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CalendarCheck, Check, Info, Lock, LogOut, Mail, Pencil, Phone, Plus, UserRound, Users } from 'lucide-react';
import useCustomer from '@/hooks/useCustomer';
import LoyaltyCard from '@/components/account/LoyaltyCard';
import { COUNTED_STATUSES, LOYALTY_RULES, formatPhone, normalizePhone } from '@/lib/loyalty';
import { formatDate, formatMoney } from '@/lib/formatters';
import { ACTIVE_STATUSES, salonNow } from '@/lib/schedule';
import { itemsText } from '@/lib/i18n';
import { useT } from '@/components/LangProvider';

const STATUS = {
  AwaitingPayment: { label: 'Төлбөр хүлээж буй', cls: 'bg-amber-100 text-amber-800' },
  Confirmed: { label: 'Баталгаажсан', cls: 'bg-emerald-100 text-emerald-700' },
  Paid: { label: 'Төлсөн', cls: 'bg-emerald-100 text-emerald-700' },
  Pending: { label: 'Хүлээгдэж буй', cls: 'bg-yellow-100 text-yellow-800' },
  Completed: { label: 'Үйлчилгээ авсан', cls: 'bg-slate-200 text-slate-700' },
  Cancelled: { label: 'Цуцалсан', cls: 'bg-rose-100 text-rose-700' },
};

function BookingItem({ booking }) {
  const t = useT();
  // A booking paid online is shown as paid until the visit is completed
  const paidAhead = booking.status === 'Pending' && booking.payment?.status === 'paid';
  const status = paidAhead ? STATUS.Paid : STATUS[booking.status] || STATUS.Pending;
  const counts = COUNTED_STATUSES.includes(booking.status);
  return (
    <div className="flex items-center gap-4 p-4 rounded-2xl bg-card border border-border">
      <div className="w-14 text-center shrink-0">
        <p className="text-xs text-muted-foreground">{booking.date.slice(5).replace('-', '/')}</p>
        <p className="text-lg font-extrabold text-primary tabular-nums">{booking.time}</p>
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-foreground truncate">{itemsText(booking, t)}</p>
        <p className="text-xs text-muted-foreground flex items-center gap-2">
          {formatDate(booking.date, t.lang)}
          <span className="inline-flex items-center gap-1">
            <Users className="w-3 h-3" /> {booking.people || 1}
          </span>
        </p>
      </div>
      <div className="text-right shrink-0">
        <p className={`font-bold tabular-nums ${counts ? 'text-foreground' : 'text-muted-foreground'}`}>
          {formatMoney(booking.price)}
        </p>
        <span className={`text-[12px] font-bold px-2 py-0.5 rounded-full ${status.cls}`}>{t(status.label)}</span>
      </div>
    </div>
  );
}

// Only redirect back into this site after finishing the profile
const safeNext = (next) =>
  next && next.startsWith('/') && !next.startsWith('//') && !next.includes('\\') && next !== '/account' ? next : null;

function AccountContent() {
  const t = useT();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { status, user, loyalty, bookings, refresh, logout } = useCustomer({ withBookings: true });
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [tab, setTab] = useState('upcoming');
  // One-time profile setup (name + phone) for new accounts
  const [setupName, setSetupName] = useState('');
  const [setupPhone, setSetupPhone] = useState('');
  const [setupError, setSetupError] = useState('');
  const [setupBusy, setSetupBusy] = useState(false);

  useEffect(() => {
    if (status === 'guest') router.replace('/login?next=/account');
  }, [status, router]);

  if (status !== 'customer') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 space-y-4">
        <div className="h-24 rounded-3xl bg-muted animate-pulse" />
        <div className="h-56 rounded-3xl bg-muted animate-pulse" />
      </div>
    );
  }

  const today = salonNow().date;
  const upcoming = bookings
    .filter((b) => ACTIVE_STATUSES.includes(b.status) && b.date >= today)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const completed = bookings
    .filter((b) => b.status === 'Completed')
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  const all = [...bookings].sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));

  const TABS = [
    { key: 'upcoming', label: t('Удахгүй болох'), list: upcoming, empty: t('Удахгүй болох захиалга алга.') },
    { key: 'completed', label: t('Дууссан үйлчилгээ'), list: completed, empty: t('Дууссан үйлчилгээ одоогоор алга.') },
    { key: 'all', label: t('Бүх түүх'), list: all, empty: t('Захиалгын түүх алга.') },
  ];
  const activeTab = TABS.find((x) => x.key === tab);

  const saveName = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    if ((await res.json()).success) {
      setEditing(false);
      refresh();
    }
  };

  const needsSetup = !user.name || !user.phone;
  const canSaveSetup = (user.name || setupName.trim()) && (user.phone || normalizePhone(setupPhone));

  const saveSetup = async (e) => {
    e.preventDefault();
    if (!canSaveSetup) return;
    setSetupBusy(true);
    setSetupError('');
    const payload = {};
    if (!user.name) payload.name = setupName;
    if (!user.phone) payload.phone = setupPhone;
    try {
      const res = await fetch('/api/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!data.success) {
        setSetupError(t(data.error) || t('Хадгалж чадсангүй'));
        return;
      }
      await refresh();
      const next = safeNext(searchParams.get('next'));
      if (next) router.replace(next);
    } catch {
      setSetupError(t('Сүлжээний алдаа. Дахин оролдоно уу.'));
    } finally {
      setSetupBusy(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 md:py-14 space-y-8">
      {/* Profile */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center text-2xl font-extrabold shadow-lg shadow-primary/20">
          {(user.name || '?').charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          {editing ? (
            <form onSubmit={saveName} className="flex items-center gap-2">
              <input
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('Таны нэр')}
                className="px-3 py-2 rounded-xl border border-border bg-background focus:border-primary outline-none"
              />
              <button type="submit" aria-label="Save" className="w-9 h-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center">
                <Check className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <button
              onClick={() => {
                setName(user.name);
                setEditing(true);
              }}
              className="group flex items-center gap-2 text-2xl font-extrabold text-foreground"
            >
              {user.name || t('Нэрээ оруулах')}
              <Pencil className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          )}
          <p className="text-sm text-muted-foreground flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5" /> {user.email}
          </p>
          {user.phone && (
            <p className="text-sm text-muted-foreground flex items-center gap-1.5" title={t('Утасны дугаар өөрчлөх бол салонтой холбогдоно уу')}>
              <Phone className="w-3.5 h-3.5" /> +976 {formatPhone(user.phone)}
              <Lock className="w-3 h-3 opacity-60" />
            </p>
          )}
        </div>
        <button
          onClick={handleLogout}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-border text-sm font-semibold text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors"
        >
          <LogOut className="w-4 h-4" />{' '}{t('Гарах')}</button>
      </div>

      {/* One-time profile setup */}
      {needsSetup && (
        <form
          onSubmit={saveSetup}
          className="rounded-3xl border-2 border-primary/30 bg-primary/5 p-6 md:p-8 space-y-4"
        >
          <div className="flex items-start gap-3">
            <span className="w-11 h-11 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center shrink-0">
              <UserRound className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-extrabold text-foreground">{t('Профайлаа гүйцээнэ үү')}</h2>
              <p className="text-sm text-muted-foreground">{t('Захиалга хийх, салонтой холбогдоход хэрэгтэй. Утасны дугаарыг нэг удаа хадгална.')}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {!user.name && (
              <label className="block">
                <span className="block text-sm font-semibold mb-1.5">{t('Нэр')}</span>
                <input
                  value={setupName}
                  onChange={(e) => setSetupName(e.target.value)}
                  placeholder={t('Таны нэр')}
                  className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                />
              </label>
            )}
            {!user.phone && (
              <label className="block">
                <span className="block text-sm font-semibold mb-1.5">{t('Утасны дугаар')}</span>
                <div className="flex items-center rounded-xl border border-border bg-background focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
                  <span className="pl-3 pr-2 text-muted-foreground font-semibold border-r border-border">+976</span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={12}
                    value={setupPhone}
                    onChange={(e) => setSetupPhone(e.target.value)}
                    placeholder="9911 2233"
                    className="flex-1 min-w-0 px-3 py-3 bg-transparent outline-none tracking-wider"
                  />
                </div>
              </label>
            )}
          </div>
          {!user.phone && (
            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
              <Lock className="w-3 h-3" />{' '}{t('Хадгалсны дараа дугаараа өөрчлөх бол салонтой холбогдоно уу.')}</p>
          )}
          {setupError && <p className="text-sm text-rose-600 font-medium">{setupError}</p>}
          <button
            type="submit"
            disabled={!canSaveSetup || setupBusy}
            className="px-6 py-3 rounded-xl bg-primary text-primary-foreground font-bold shadow-md hover:opacity-90 disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none disabled:cursor-not-allowed"
          >
            {setupBusy ? t('Хадгалж байна...') : t('Хадгалах')}
          </button>
        </form>
      )}

      {/* Loyalty Member */}
      <LoyaltyCard loyalty={loyalty} />

      {/* Rules */}
      <div className="rounded-2xl bg-muted/50 border border-border p-5 text-sm text-muted-foreground flex gap-3">
        <Info className="w-5 h-5 text-primary shrink-0" />
        <div className="space-y-1">
          <p className="font-bold text-foreground">{t('Loyalty Member хэрхэн болох вэ?')}</p>
          <ul className="list-disc pl-4 space-y-0.5">
            {LOYALTY_RULES.map((r) => (
              <li key={r.minSpend}>
                {formatMoney(r.minSpend)}{t('-өөс дээш →')}{' '}<b className="text-foreground">{r.months}{' '}{t('сар')}</b> Loyalty Member
              </li>
            ))}
            <li>{t('Цуцлагдаагүй бүх захиалга (хүлээгдэж буй, дууссан) шууд тооцогдоно. Цуцалбал хасагдана.')}</li>
            <li>{t('Loyalty Member хугацаа дуусахад тоолуур 0-ээс дахин эхэлнэ.')}</li>
          </ul>
        </div>
      </div>

      {/* Bookings */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-foreground flex items-center gap-2">
            <CalendarCheck className="w-5 h-5 text-primary" />{' '}{t('Миний захиалгууд')}</h2>
          <button
            onClick={() => router.push('/booking')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-bold shadow-md hover:opacity-90"
          >
            <Plus className="w-4 h-4" />{' '}{t('Цаг захиалах')}</button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-muted/60 border border-border rounded-2xl p-1 w-full sm:w-fit">
          {TABS.map((x) => (
            <button
              key={x.key}
              onClick={() => setTab(x.key)}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors ${
                tab === x.key ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {x.label}
              <span className={`ml-1.5 text-xs ${tab === x.key ? 'opacity-80' : 'opacity-60'}`}>{x.list.length}</span>
            </button>
          ))}
        </div>

        {activeTab.list.length === 0 ? (
          <p className="text-sm text-muted-foreground p-6 text-center rounded-2xl border border-dashed border-border">
            {activeTab.empty}
          </p>
        ) : (
          <div className="space-y-3">
            {activeTab.list.map((b) => (
              <BookingItem key={b._id} booking={b} />
            ))}
          </div>
        )}

        {tab === 'completed' && completed.length > 0 && (
          <p className="text-xs text-muted-foreground text-right">{t('Нийт үйлчилгээ авсан дүн:')}{' '}<b className="text-foreground">{formatMoney(loyalty.totalSpend)}</b>
          </p>
        )}
      </section>
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto px-4 py-16 space-y-4">
          <div className="h-24 rounded-3xl bg-muted animate-pulse" />
        </div>
      }
    >
      <AccountContent />
    </Suspense>
  );
}
