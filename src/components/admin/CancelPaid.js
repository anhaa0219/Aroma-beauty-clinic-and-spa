'use client';

import { useState } from 'react';
import { CheckField } from '@/components/admin/FormDialog';
import { quietButton } from '@/components/admin/ui';
import { formatMoney } from '@/lib/formatters';

/** Asks once more before cancelling an order; for a paid one also whether the money goes back. */
export default function CancelPaid({ amount, giveBackFirst = true, hint, restock = false, busy, onBack, onCancel }) {
  const [giveBack, setGiveBack] = useState(giveBackFirst);
  const [putBack, setPutBack] = useState(true);
  return (
    <div>
      <p className="text-base font-semibold">Энэ захиалгыг цуцлах уу?</p>
      {hint && <p className="mt-1 text-base text-muted-foreground">{hint}</p>}
      {amount > 0 && <CheckField checked={giveBack} onChange={setGiveBack}>Төлсөн {formatMoney(amount)}-г буцаана</CheckField>}
      {restock && <CheckField checked={putBack} onChange={setPutBack}>Барааг үлдэгдэлд буцааж нэмнэ</CheckField>}
      <div className="mt-3 flex items-center justify-between gap-3">
        <button type="button" disabled={busy} onClick={onBack} className={quietButton}>Болих</button>
        <button type="button" disabled={busy} onClick={() => onCancel({ giveBack: amount > 0 && giveBack, restock: restock && putBack })} className="h-12 cursor-pointer rounded-full bg-rose-700 px-6 text-base font-bold text-white disabled:opacity-50">Тийм, цуцал</button>
      </div>
    </div>
  );
}
