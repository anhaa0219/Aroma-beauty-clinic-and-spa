'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronRight, Undo2 } from 'lucide-react';
import { adminFetch } from '@/lib/adminFetch';
import { formatMoney } from '@/lib/formatters';

/** On the admin home: money that still has to go back to customers. Asks again whenever `refresh` changes. */
export default function RefundsDue({ refresh }) {
  const [due, setDue] = useState([]);
  useEffect(() => {
    let gone = false;
    adminFetch('/api/admin/refunds').then((res) => !gone && res.success && setDue(res.data.filter((o) => o.refund.status === 'due'))).catch(() => {});
    return () => { gone = true; };
  }, [refresh]);
  if (!due.length) return null;
  return (
    <Link href="/admin/refunds" className="mt-5 flex min-h-14 w-full items-center gap-3 rounded-2xl bg-rose-50 px-4 py-3 text-base text-rose-950 hover:bg-rose-100">
      <Undo2 className="h-5 w-5 shrink-0 text-rose-700" />
      <span className="flex-1"><b>{formatMoney(due.reduce((sum, o) => sum + o.refund.amount, 0))}</b> буцаах үлдсэн ({due.length})</span>
      <ChevronRight className="h-5 w-5 shrink-0" />
    </Link>
  );
}
