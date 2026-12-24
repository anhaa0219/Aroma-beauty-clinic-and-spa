'use client';

import { useState } from 'react';
import { Phone } from 'lucide-react';
import { Dialog } from '@/components/admin/FormDialog';
import CancelPaid from '@/components/admin/CancelPaid';
import { primaryButton, quietButton } from '@/components/admin/ui';
import { pendingReceiptText } from '@/lib/ebarimt';
import { isEarlyCancel } from '@/lib/refunds';
import { ACTIVE_STATUSES, CANCEL_FREE_HOURS } from '@/lib/schedule';
import { formatDateMn, formatMoney } from '@/lib/formatters';
import { formatPhone } from '@/lib/loyalty';

const SOURCES = { phone: 'Утсаар', 'walk-in': 'Биечлэн ирсэн' };
const STATUS = { AwaitingPayment: 'Төлбөр төлж байна', Completed: 'Дууссан', Cancelled: 'Цуцалсан' };

function receiptText(e) {
  const who = e.type === 'COMPANY' ? ['Байгууллага', e.register].join(', ') : 'Хувь хүн';
  return `${who} (${e.status === 'issued' ? 'гарсан' : pendingReceiptText(e)})`;
}

/** Everything about one booking, with its actions. onStatus(status, giveBack) returns true when it was saved. */
export default function BookingDetails({ booking: b, loyalty, onClose, onComplete, onStatus }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const active = ACTIVE_STATUSES.includes(b.status);
  const paid = b.payment?.status === 'paid';
  const change = async (status, giveBack) => {
    setBusy(true);
    if (await onStatus(status, giveBack)) onClose();
    else setBusy(false);
  };

  const early = isEarlyCancel(b);
  const rows = [
    ['Цаг', `${formatDateMn(b.date)}, ${b.time}${b.endTime ? ` – ${b.endTime}` : ''}`],
    ['Үйлчилгээ', (b.items?.length ? b.items : [{ serviceName: b.serviceName, quantity: 1 }]).map((l) => (
      <span key={l.serviceName} className="block">{l.serviceName}{l.quantity > 1 && ` ×${l.quantity}`}</span>
    ))],
    (b.people || 1) > 1 && ['Хүний тоо', b.people],
    ['Үнэ', `${b.price ? formatMoney(b.price) : 'Лавлах'}${paid ? `, QPay-ээр төлсөн${b.payment.simulated ? ' (туршилт)' : ''}` : ''}`],
    b.customerEmail && ['Имэйл', <a key="mail" href={`mailto:${b.customerEmail}`} className="break-all text-primary">{b.customerEmail}</a>],
    loyalty?.isMember && ['Loyalty', `Гишүүн, ${loyalty.daysLeft} хоног үлдсэн`],
    b.note && ['Тэмдэглэл', b.note],
    paid && b.ebarimt && ['И-баримт', receiptText(b.ebarimt)],
    b.workers?.length > 0 && ['Үйлчилсэн', b.workers.map((w) => w.staffName.split(' ')[0]).join(', ')],
    STATUS[b.status] && ['Төлөв', STATUS[b.status]],
    b.refund && ['Төлбөр', { due: `${formatMoney(b.refund.amount)} буцаах үлдсэн`, done: `${formatMoney(b.refund.amount)} буцаасан`, none: 'Буцаахгүй' }[b.refund.status]],
    ['Захиалсан', SOURCES[b.source] || 'Сайтаар'],
    ['Код', b.orderId],
  ].filter(Boolean);

  return (
    <Dialog
      title={b.customerName}
      onClose={onClose}
      busy={busy}
      footer={
        b.status === 'AwaitingPayment' || b.refund?.status === 'done' ? null : (
          <>
            {active && confirming ? (
              <CancelPaid
                amount={paid ? b.payment.paidAmount || b.price : 0}
                giveBackFirst={early}
                hint={paid && (early ? `Цаг хүртэл ${CANCEL_FREE_HOURS}-өөс дээш цаг байна. Дүрмээр мөнгийг бүтэн буцаана.` : `Цаг хүртэл ${CANCEL_FREE_HOURS} цаг хүрэхгүй байна. Буцаах эсэхийг та шийднэ.`)}
                busy={busy}
                onBack={() => setConfirming(false)}
                onCancel={({ giveBack }) => change('Cancelled', paid ? giveBack : undefined)}
              />
            ) : (
            <div className="flex items-center justify-between gap-3">
              {!active ? (
                <button disabled={busy} onClick={() => change('Pending')} className={quietButton}>Хүлээгдэж буй болгох</button>
              ) : (
                <>
                  <button onClick={() => setConfirming(true)} className="h-12 cursor-pointer rounded-full px-5 text-base font-bold text-rose-700 hover:bg-rose-50">Цуцлах</button>
                  <button onClick={onComplete} className={primaryButton}>Дуусгах</button>
                </>
              )}
            </div>
            )}
          </>
        )
      }
    >
      {b.payment?.paidLate && (
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-base font-medium text-amber-900">Хугацаа дууссаны дараа төлсөн. Цаг нь давхцаагүй эсэхийг шалгана уу.</p>
      )}
      {b.customerPhone && (
        <a href={`tel:${b.customerPhone}`} className={`${quietButton} w-full tabular-nums`}>
          <Phone className="h-4 w-4 text-primary" /> {formatPhone(b.customerPhone)}
        </a>
      )}
      <dl className="space-y-3 text-base">
        {rows.map(([label, value]) => (
          <div key={label} className="flex gap-4">
            <dt className="w-28 shrink-0 text-muted-foreground">{label}</dt>
            <dd className="min-w-0 flex-1 font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </Dialog>
  );
}
