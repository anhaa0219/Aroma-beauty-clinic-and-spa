import Image from 'next/image';
import { formatMoney } from '@/lib/formatters';

/** The card itself, as it looks on the page, while it is being filled in and after it is paid. */
export default function GiftCard({ t, amount, to, message, code, expiresAt, className = '' }) {
  return (
    <div className={`@container relative isolate flex aspect-[1.6] flex-col justify-between overflow-hidden rounded-3xl bg-linear-to-br from-[#f3eef8] via-lilac to-[#d6c8e4] p-[7%] text-foreground shadow-xl shadow-violet/20 ${className}`}>
      <Image src="/logo-mark.png" alt="" width={408} height={380} className="absolute -right-[14%] -bottom-[24%] -z-10 w-[62%] opacity-45" />
      <div className="flex items-start justify-between gap-4">
        <span>
          <span className="block text-[clamp(1rem,5cqw,1.5rem)] font-light tracking-[0.25em]">AROMA</span>
          <span className="block text-[clamp(0.75rem,3cqw,0.95rem)] text-violet">{t('Бэлгийн карт')}</span>
        </span>
        <span className="font-display text-[clamp(1.4rem,8cqw,2.6rem)] leading-none tabular-nums">{formatMoney(amount)}</span>
      </div>
      <div className="min-w-0">
        {to && <p className="truncate font-display text-[clamp(1.1rem,5.5cqw,1.75rem)]">{to}</p>}
        {message && <p className="mt-1 line-clamp-2 max-w-[75%] text-[clamp(0.8rem,3.2cqw,1rem)] leading-snug break-words">{message}</p>}
        {code && <p className="mt-2 font-mono text-[clamp(1rem,5cqw,1.5rem)] font-bold tracking-wide text-primary">{code}</p>}
        {expiresAt && <p className="text-[clamp(0.8rem,3.2cqw,1rem)] text-violet tabular-nums">{t('{0} хүртэл хүчинтэй', expiresAt.replaceAll('-', '.'))}</p>}
      </div>
    </div>
  );
}
