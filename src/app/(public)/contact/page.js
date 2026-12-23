import { salonInfo } from '@/lib/data';
import { getT } from '@/lib/getT';

const { location, bookingPhone, email, workingHours } = salonInfo.details;

const ROWS = [
  { label: '📍 Хаяг', value: location },
  { label: '📞 Утас', value: bookingPhone, href: `tel:${bookingPhone}` },
  { label: '✉️ Имэйл', value: email, href: `mailto:${email}` },
  { label: '⏰ Ажлын цаг', value: workingHours },
];

export default async function ContactPage() {
  const t = await getT();
  return (
    <div className="flex flex-col items-center py-12 px-4 max-w-2xl mx-auto text-foreground">
      <h1 className="text-4xl font-extrabold tracking-tight mb-10 text-primary">{t('Холбоо барих')}</h1>

      <dl className="w-full border border-border bg-card p-6 sm:p-8 rounded-lg shadow-sm space-y-6">
        {ROWS.map(({ label, value, href }) => (
          <div key={label}>
            <dt className="font-semibold mb-1">{t(label)}</dt>
            <dd className="text-muted-foreground break-words">
              {href ? <a href={href} className="hover:text-primary underline underline-offset-4">{value}</a> : t(value)}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
