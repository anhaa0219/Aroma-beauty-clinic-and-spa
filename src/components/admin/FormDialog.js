'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { primaryButton } from '@/components/admin/ui';

export const adminInput =
  'w-full rounded-xl border border-border bg-card px-4 py-3 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary/30';

export function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-bold">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-muted-foreground">{hint}</span>}
    </label>
  );
}

export function CheckField({ checked, onChange, children }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-base">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 shrink-0 accent-primary" />
      <span>{children}</span>
    </label>
  );
}

/** "189 900" while typing; the parent keeps plain digits. */
export function NumberInput({ value, onChange, ...props }) {
  return (
    <input
      {...props}
      inputMode="numeric"
      autoComplete="off"
      value={value.replace(/\B(?=(\d{3})+$)/g, ' ')}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 9))}
      className={`${adminInput} tabular-nums`}
    />
  );
}

/** The plain modal window. footer stays visible while the content scrolls. */
export function Dialog({ title, onClose, busy = false, footer, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
      onClick={(e) => e.target === ref.current && !busy && !footer && onClose()}
      className="m-auto max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-xl overflow-hidden rounded-3xl bg-background text-foreground shadow-2xl backdrop:bg-foreground/50"
    >
      <div className="flex max-h-[92dvh] flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-border py-3 pr-3 pl-6">
          <h2 className="text-xl font-extrabold">{title}</h2>
          <button type="button" onClick={onClose} disabled={busy} aria-label="Хаах" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-muted cursor-pointer">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-6">{children}</div>
        {footer && <div className="border-t border-border p-4 sm:px-6">{footer}</div>}
      </div>
    </dialog>
  );
}

/**
 * Modal add/edit form. onSave() returns an error text, or nothing when saved (the parent then closes it).
 * onDelete is optional and asks once more before deleting.
 */
export default function FormDialog({ title, onClose, onSave, onDelete, saveLabel = 'Хадгалах', canSave = true, children }) {
  const formId = useId();
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState('');

  const run = async (action) => {
    setBusy(true);
    setError('');
    let message;
    try {
      message = await action();
    } catch {
      message = 'Сүлжээний алдаа. Дахин оролдоно уу.';
    }
    if (message) {
      setError(message);
      setBusy(false);
    }
  };

  return (
    <Dialog
      title={title}
      onClose={onClose}
      busy={busy}
      footer={
        <>
          {error && <p role="alert" className="mb-3 rounded-xl bg-rose-50 px-4 py-3 text-base font-medium text-rose-700">{error}</p>}
          <div className="flex items-center gap-3">
            {onDelete && (
              <button
                type="button"
                disabled={busy}
                onClick={() => (confirming ? run(onDelete) : setConfirming(true))}
                className={`h-12 rounded-full px-5 text-base font-bold cursor-pointer ${confirming ? 'bg-rose-700 text-white' : 'text-rose-700 hover:bg-rose-50'}`}
              >
                {confirming ? 'Тийм, устга' : 'Устгах'}
              </button>
            )}
            <button type="submit" form={formId} disabled={busy || !canSave} className={`${primaryButton} ml-auto`}>
              {busy && <Loader2 className="h-4 w-4 animate-spin" />} {saveLabel}
            </button>
          </div>
        </>
      }
    >
      <form
        id={formId}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          run(onSave);
        }}
        className="space-y-5"
      >
        {children}
      </form>
    </Dialog>
  );
}
