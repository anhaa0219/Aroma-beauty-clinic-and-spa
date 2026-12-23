'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';
import FormDialog from '@/components/admin/FormDialog';
import { staffList } from '@/lib/data';

/** Marks a booking as done: pick who worked on it. onConfirm(staffIds) returns an error text, or nothing. */
export default function CompleteBooking({ booking, onClose, onConfirm }) {
  const people = booking.people || 1;
  const [selected, setSelected] = useState([]);
  const toggle = (id) => setSelected((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));

  return (
    <FormDialog title="Хэн үйлчилсэн бэ?" onClose={onClose} onSave={() => onConfirm(selected)} saveLabel="Дуусгах" canSave={selected.length > 0}>
      <p className="text-base text-muted-foreground">
        <b className="text-foreground">{booking.customerName}</b>, {booking.time}
        {people > 1 && ` · ${people} хүн`}
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        {staffList.map((s) => {
          const on = selected.includes(s.id);
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => toggle(s.id)}
              aria-pressed={on}
              className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-left ${on ? 'border-primary bg-primary/10' : 'border-border hover:border-primary'}`}
            >
              <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${on ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground/50'}`}>
                {on && <Check className="h-4 w-4" strokeWidth={3} />}
              </span>
              <span className="min-w-0">
                <span className="block font-bold">{s.firstName}</span>
                <span className="block text-sm leading-snug text-muted-foreground">{s.role}</span>
              </span>
            </button>
          );
        })}
      </div>
      {selected.length > 0 && selected.length !== people && (
        <p className="text-base text-amber-800">Үйлчлүүлэгч {people}, сонгосон ажилтан {selected.length} байна. Зөв бол үргэлжлүүлнэ үү.</p>
      )}
    </FormDialog>
  );
}
