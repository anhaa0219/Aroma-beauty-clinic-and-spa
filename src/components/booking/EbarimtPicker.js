'use client';

import { useState } from 'react';
import { Building2, Receipt, User } from 'lucide-react';
import { useT } from '@/components/LangProvider';
import { isCompanyRegister } from '@/lib/ebarimt';

/**
 * eBarimt receiver: an individual or a company (by its 7-digit register).
 * onChange({ type: 'CITIZEN' } | { type: 'COMPANY', register } | null while the register is incomplete)
 */
export default function EbarimtPicker({ onChange }) {
  const t = useT();
  const [type, setType] = useState('CITIZEN');
  const [register, setRegister] = useState('');
  const complete = isCompanyRegister(register);

  const update = (nextType, nextRegister) => {
    setType(nextType);
    setRegister(nextRegister);
    if (nextType === 'CITIZEN') onChange({ type: 'CITIZEN' });
    else onChange(isCompanyRegister(nextRegister) ? { type: 'COMPANY', register: nextRegister } : null);
  };

  const option = (key, Icon, label) => (
    <button
      type="button"
      aria-pressed={type === key}
      onClick={() => update(key, register)}
      className={`flex-1 flex min-h-12 items-center justify-center gap-2 px-2 rounded-xl border-2 font-bold text-sm transition-all cursor-pointer ${
        type === key ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/40'
      }`}
    >
      <Icon className="w-4 h-4 shrink-0" /> {label}
    </button>
  );

  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <h3 className="mb-4 flex items-center gap-2 font-bold"><Receipt className="h-5 w-5 text-primary" /> {t('И-баримт')}</h3>
      <div className="flex gap-3">
        {option('CITIZEN', User, t('Хувь хүн'))}
        {option('COMPANY', Building2, t('Байгууллага'))}
      </div>
      {type === 'COMPANY' && (
        <div className="mt-4">
          <label htmlFor="ebarimt-register" className="mb-2 block text-sm font-bold">{t('Байгууллагын регистр')}</label>
          <input
            id="ebarimt-register"
            type="text"
            inputMode="numeric"
            placeholder="1234567"
            value={register}
            onChange={(e) => update('COMPANY', e.target.value.replace(/\D/g, '').slice(0, 7))}
            className="w-full rounded-xl border border-border bg-background p-3 text-lg tracking-widest outline-none focus:ring-2 focus:ring-primary/40"
          />
          <p className={`mt-2 text-sm ${complete ? 'font-semibold text-emerald-700' : 'text-muted-foreground'}`}>
            {complete ? t('И-баримт {0} регистр дээр гарна.', register) : t('7 оронтой дугаар')}
          </p>
        </div>
      )}
    </div>
  );
}
