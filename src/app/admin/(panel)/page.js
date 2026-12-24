'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, CalendarDays, Check, ChevronLeft, ChevronRight, Crown, Plus, Search } from 'lucide-react';
import BookingDetails from '@/components/admin/BookingDetails';
import CapacityChart from '@/components/admin/CapacityChart';
import CompleteBooking from '@/components/admin/CompleteBooking';
import DayTimetable from '@/components/admin/DayTimetable';
import HomeShop from '@/components/admin/HomeShop';
import RefundsDue from '@/components/admin/RefundsDue';
import NewBookingDrawer from '@/components/admin/NewBookingDrawer';
import { Dialog, adminInput } from '@/components/admin/FormDialog';
import { EmptyNote, ErrorNote, Segmented, listCard, primaryButton, quietButton } from '@/components/admin/ui';
import CalendarPicker from '@/components/booking/CalendarPicker';
import { ACTIVE_STATUSES, salonNow, toMinutes, toTime } from '@/lib/schedule';
import { addDays, formatDateMn, formatMoney } from '@/lib/formatters';
import { computeLoyalty, formatPhone } from '@/lib/loyalty';

const REFRESH_MS = 30_000;
const VIEWS = [
  { key: 'list', label: 'Жагсаалт' },
  { key: 'schedule', label: 'Хуваарь' },
];

const endMinutesOf = (b) => (b.endTime ? toMinutes(b.endTime) : toMinutes(b.time) + (b.durationMinutes || 60));
const byTime = (a, b) => (a.date + a.time).localeCompare(b.date + b.time);

// Bookings whose time has already passed: the salon still has to complete (or cancel) them
const isOverdue = (b, now) =>
  ACTIVE_STATUSES.includes(b.status) && (b.date < now.date || (b.date === now.date && endMinutesOf(b) <= now.minutes));

function BookingRow({ booking: b, isMember, now, showDate, onOpen, onComplete }) {
  const active = ACTIVE_STATUSES.includes(b.status);
  const overdue = isOverdue(b, now);
  const running = active && b.date === now.date && !overdue && toMinutes(b.time) <= now.minutes;
  const services = (b.items?.length ? b.items : [{ serviceName: b.serviceName, quantity: 1 }])
    .map((l) => l.serviceName + (l.quantity > 1 ? ` ×${l.quantity}` : ''))
    .join(', ');

  return (
    <li className={`flex flex-col sm:flex-row sm:items-center sm:gap-2 sm:pr-4 ${running ? 'bg-primary/5' : ''}`}>
      <button onClick={onOpen} className="flex w-full min-w-0 flex-1 cursor-pointer items-start gap-4 px-4 py-3 sm:pr-0 text-left hover:bg-muted/60 sm:gap-6 sm:pl-5">
        <span className="w-[4.25rem] shrink-0 tabular-nums">
          <span className={`block text-xl leading-7 font-extrabold ${active ? 'text-primary' : 'text-muted-foreground'}`}>{b.time}</span>
          <span className="block text-sm text-muted-foreground">{b.endTime || toTime(endMinutesOf(b))}</span>
        </span>
        <span className={`min-w-0 flex-1 ${b.status === 'Cancelled' ? 'text-muted-foreground line-through' : ''}`}>
          <span className="flex items-center gap-2 text-base leading-7 font-bold">
            <span className="truncate">{b.customerName}</span>
            {isMember && <Crown aria-label="Loyalty гишүүн" className="h-4 w-4 shrink-0 text-amber-600" />}
            {running && <span className="shrink-0 rounded-full bg-primary px-2.5 text-sm leading-6 text-primary-foreground">Одоо</span>}
          </span>
          <span className="line-clamp-2 text-base leading-snug text-muted-foreground">{services}</span>
          <span className="flex flex-wrap gap-x-3 text-base tabular-nums">
            {b.customerPhone && <span>{formatPhone(b.customerPhone)}</span>}
            <span className="font-semibold">{b.price ? formatMoney(b.price) : 'Үнэ лавлах'}</span>
            {b.payment?.status === 'paid' && <span className="font-semibold text-emerald-700">Төлсөн</span>}
          </span>
          {b.note && <span className="mt-1 block text-base leading-snug text-amber-800">{b.note}</span>}
          {showDate && <span className="mt-1 block text-base font-semibold text-primary">{formatDateMn(b.date)}</span>}
        </span>
      </button>
      {active && b.date <= now.date && (
        <button
          onClick={onComplete}
          className="mr-4 mb-4 ml-[6.25rem] h-11 shrink-0 cursor-pointer rounded-full border border-primary/40 sm:m-0 px-4 text-base font-bold text-primary hover:bg-primary hover:text-primary-foreground"
        >
          Дуусгах
        </button>
      )}
      {b.status === 'Completed' && (
        <span className="mb-3 ml-[6.25rem] inline-flex shrink-0 items-center gap-1.5 text-base font-semibold text-emerald-700 sm:m-0">
          <Check className="h-5 w-5" /> Дууссан
        </span>
      )}
      {b.status === 'AwaitingPayment' && <span className="mb-3 ml-[6.25rem] shrink-0 text-base font-semibold text-amber-800 sm:m-0">Төлж байна</span>}
    </li>
  );
}

export default function AdminBookingsPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState('');
  const [now, setNow] = useState(() => salonNow());
  const [date, setDate] = useState(() => salonNow().date);
  const [view, setView] = useState('list');
  const [onlyOverdue, setOnlyOverdue] = useState(false);
  const [search, setSearch] = useState('');
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [drawer, setDrawer] = useState(null); // { date, time? } while the new-booking panel is open
  const [openId, setOpenId] = useState(null); // booking shown in the details window
  const [completingId, setCompletingId] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const today = now.date;

  const showToast = (message, isError = false) => {
    clearTimeout(toastTimer.current);
    setToast({ message, isError });
    toastTimer.current = setTimeout(() => setToast(null), 3500);
  };

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/bookings', { cache: 'no-store' });
      if (res.redirected) {
        router.replace('/admin/login'); // Session expired
        return;
      }
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setBookings(data.data);
      setError('');
    } catch {
      setError('Захиалга ачаалж чадсангүй. Интернэтээ шалгаарай, автоматаар дахин оролдоно.');
    } finally {
      setNow(salonNow());
    }
  }, [router]);

  // Refreshes by itself, so online bookings show up while the page is open
  useEffect(() => {
    const first = setTimeout(load, 0);
    const timer = setInterval(load, REFRESH_MS);
    window.addEventListener('focus', load);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      window.removeEventListener('focus', load);
    };
  }, [load]);

  // Returns an error text, or nothing when saved
  const updateStatus = async (orderId, status, workerIds, giveBack) => {
    let message;
    try {
      const res = await fetch('/api/admin/bookings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, status, workerIds, giveBack }),
      });
      const data = await res.json();
      if (!data.success) message = data.error || 'Хадгалж чадсангүй';
      else setBookings((list) => list.map((b) => (b.orderId === orderId ? data.data : b)));
    } catch {
      message = 'Хадгалж чадсангүй. Дахин оролдоно уу.';
    }
    if (!message) showToast({ Cancelled: 'Захиалга цуцлагдлаа', Completed: 'Захиалга дууслаа', Pending: 'Хүлээгдэж буй болголоо' }[status]);
    return message;
  };

  const closeDrawer = useCallback(() => setDrawer(null), []);
  const goTo = (d) => {
    setDate(d);
    setOnlyOverdue(false);
    setSearch('');
  };

  const all = bookings || [];

  // Loyalty membership per customer account (email), from their whole history
  const byEmail = {};
  for (const b of all) if (b.customerEmail) (byEmail[b.customerEmail] ||= []).push(b);
  const loyaltyByEmail = Object.fromEntries(Object.entries(byEmail).map(([email, list]) => [email, computeLoyalty(list)]));

  // Booking count per day for the calendar
  const marks = {};
  for (const b of all) if (b.status !== 'Cancelled') marks[b.date] = (marks[b.date] || 0) + 1;

  const overdue = all.filter((b) => isOverdue(b, now)).sort(byTime);
  const day = all.filter((b) => b.date === date).sort(byTime);
  const dayLive = day.filter((b) => b.status !== 'Cancelled');
  const dayCancelled = day.filter((b) => b.status === 'Cancelled');
  const dayCounted = dayLive.filter((b) => b.status !== 'AwaitingPayment');
  const query = search.trim().toLowerCase();
  const found = query
    ? all.filter((b) => [b.customerName, b.customerPhone, b.customerEmail, b.orderId].some((v) => v?.toLowerCase().includes(query))).sort(byTime).reverse()
    : null;

  const relative = { [today]: 'Өнөөдөр', [addDays(today, 1)]: 'Маргааш', [addDays(today, -1)]: 'Өчигдөр' }[date];
  const opened = all.find((b) => b.orderId === openId);
  const completing = all.find((b) => b.orderId === completingId);

  const list = (items, showDate) => (
    <ul className={listCard}>
      {items.map((b) => (
        <BookingRow
          key={b.orderId}
          booking={b}
          isMember={loyaltyByEmail[b.customerEmail]?.isMember}
          now={now}
          showDate={showDate}
          onOpen={() => setOpenId(b.orderId)}
          onComplete={() => setCompletingId(b.orderId)}
        />
      ))}
    </ul>
  );

  let content;
  if (!bookings) content = !error && <div className="h-64 animate-pulse rounded-2xl bg-muted" />;
  else if (found) content = found.length ? list(found, true) : <EmptyNote>«{search.trim()}» гэсэн захиалга олдсонгүй</EmptyNote>;
  else if (onlyOverdue) content = overdue.length ? list(overdue, true) : <EmptyNote>Бүгдийг дуусгасан байна</EmptyNote>;
  else if (view === 'schedule')
    content = (
      <div className="space-y-4">
        <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
          <DayTimetable bookings={dayLive} nowMinutes={date === today ? now.minutes : null} isPastDay={date < today} onSelect={(b) => setOpenId(b.orderId)} />
        </section>
        <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
          <h2 className="font-bold">Сул ажилтан</h2>
          <p className="mb-4 text-base text-muted-foreground">Цаг дээр дарж захиалга нэмнэ.</p>
          <CapacityChart
            bookings={day.filter((b) => ACTIVE_STATUSES.includes(b.status))}
            isToday={date === today}
            nowMinutes={date < today ? Infinity : date === today ? now.minutes : -Infinity}
            onPickTime={(time) => setDrawer({ date, time })}
          />
        </section>
      </div>
    );
  else
    content = (
      <>
        {dayLive.length ? list(dayLive, false) : <EmptyNote>Энэ өдөр захиалга алга</EmptyNote>}
        {dayCancelled.length > 0 && (
          <details className="mt-4">
            <summary className="flex min-h-11 cursor-pointer items-center text-base font-semibold text-muted-foreground">Цуцалсан {dayCancelled.length}</summary>
            <div className="mt-2">{list(dayCancelled, false)}</div>
          </details>
        )}
      </>
    );

  const arrow = 'flex h-12 w-11 cursor-pointer items-center justify-center rounded-full hover:bg-muted';

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:gap-5">
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold sm:text-3xl">{relative || formatDateMn(date)}</h1>
            {relative && <p className="text-base text-muted-foreground">{formatDateMn(date)}</p>}
          </div>
          <div className="flex shrink-0 items-center rounded-full border border-border bg-card">
            <button onClick={() => goTo(addDays(date, -1))} aria-label="Өмнөх өдөр" className={arrow}><ChevronLeft className="h-5 w-5" /></button>
            <button onClick={() => setCalendarOpen(true)} aria-label="Өдөр сонгох" className={arrow}><CalendarDays className="h-5 w-5 text-primary" /></button>
            <button onClick={() => goTo(addDays(date, 1))} aria-label="Дараагийн өдөр" className={arrow}><ChevronRight className="h-5 w-5" /></button>
          </div>
        </div>
        <div className="relative w-full sm:order-last lg:order-none lg:w-auto lg:max-w-sm lg:flex-1">
          <Search className="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <input type="search" aria-label="Захиалга хайх" placeholder="Нэр, утас, кодоор хайх" value={search} onChange={(e) => setSearch(e.target.value)} className={`${adminInput} pl-12`} />
        </div>
        <button onClick={() => setDrawer({ date: date >= today ? date : today })} className={`${primaryButton} w-full sm:w-auto`}>
          <Plus className="h-5 w-5" /> Цаг захиалга нэмэх
        </button>
      </div>

      <ErrorNote>{error}</ErrorNote>

      <RefundsDue refresh={bookings} />

      {overdue.length > 0 && !onlyOverdue && !query && (
        <button onClick={() => setOnlyOverdue(true)} className="mt-5 flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-2xl bg-amber-100 px-4 py-3 text-left text-base text-amber-950 hover:bg-amber-200/70">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700" />
          <span className="flex-1"><b>{overdue.length} захиалга</b> дуусгаагүй байна</span>
          <ChevronRight className="h-5 w-5 shrink-0" />
        </button>
      )}

      <div className="mt-6 grid items-start gap-x-8 gap-y-10 xl:grid-cols-[minmax(0,1fr)_23rem]">
        <section className="min-w-0">
          <div className="mb-3 flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <h2 className="text-xl font-extrabold">
              {query ? `${found.length} олдлоо` : onlyOverdue ? 'Дуусгаагүй захиалга' : 'Цаг захиалга'}
              {!query && !onlyOverdue && dayCounted.length > 0 && (
                <span className="ml-3 text-base font-medium whitespace-nowrap text-muted-foreground tabular-nums">
                  {dayCounted.length} · {formatMoney(dayCounted.reduce((sum, b) => sum + (b.price || 0), 0))}
                </span>
              )}
            </h2>
            {onlyOverdue && !query ? (
              <button onClick={() => setOnlyOverdue(false)} className={quietButton}><ChevronLeft className="h-5 w-5" /> Буцах</button>
            ) : (
              !query && <Segmented label="Харагдац" options={VIEWS} value={view} onChange={setView} />
            )}
          </div>
          {content}
        </section>

        <HomeShop />
      </div>

      {calendarOpen && (
        <Dialog title="Өдөр сонгох" onClose={() => setCalendarOpen(false)}>
          <CalendarPicker value={date} today={today} marks={marks} onChange={(d) => { goTo(d); setCalendarOpen(false); }} />
          <button onClick={() => { goTo(today); setCalendarOpen(false); }} className={`${quietButton} w-full`}>Өнөөдөр</button>
        </Dialog>
      )}

      {opened && !completing && (
        <BookingDetails
          booking={opened}
          loyalty={loyaltyByEmail[opened.customerEmail]}
          onClose={() => setOpenId(null)}
          onComplete={() => setCompletingId(opened.orderId)}
          onStatus={async (status, giveBack) => {
            const message = await updateStatus(opened.orderId, status, undefined, giveBack);
            if (message) showToast(message, true);
            return !message;
          }}
        />
      )}

      {completing && (
        <CompleteBooking
          booking={completing}
          onClose={() => setCompletingId(null)}
          onConfirm={async (workerIds) => {
            const message = await updateStatus(completing.orderId, 'Completed', workerIds);
            if (message) return message;
            setCompletingId(null);
            setOpenId(null);
          }}
        />
      )}

      {drawer && (
        <NewBookingDrawer
          today={today}
          presetDate={drawer.date}
          presetTime={drawer.time}
          loyaltyByEmail={loyaltyByEmail}
          onClose={closeDrawer}
          onCreated={(booking) => {
            setDrawer(null);
            setBookings((current) => [booking, ...(current || [])]);
            goTo(booking.date);
            showToast(`${booking.customerName}, ${booking.time} захиалга нэмэгдлээ`);
          }}
        />
      )}

      {toast && (
        <p popover="manual" ref={(el) => { if (el && !el.matches(':popover-open')) el.showPopover(); }} role="status" className={`fixed inset-auto bottom-24 left-1/2 m-0 -translate-x-1/2 rounded-full px-6 py-3 text-base font-semibold whitespace-nowrap shadow-xl lg:bottom-8 ${toast.isError ? 'bg-rose-700 text-white' : 'bg-foreground text-background'}`}>
          {toast.message}
        </p>
      )}
    </>
  );
}
