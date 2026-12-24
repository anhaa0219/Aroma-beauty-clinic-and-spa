import { Clock, Mail, MapPin, Navigation, Phone } from 'lucide-react';
import { salonInfo } from '@/lib/data';
import { getT } from '@/lib/getT';

const { location, bookingPhone, email, workingHours, facebook, map } = salonInfo.details;

export async function generateMetadata() {
  const t = await getT();
  return { title: t('Холбоо барих'), description: t('Aroma Spa-ийн хаяг, газрын зураг, утас, ажлын цаг. ХУД, Маршал Таун, King Tower 135-р байр.') };
}

const ROWS = [
  { Icon: MapPin, label: 'Хаяг', value: location },
  { Icon: Phone, label: 'Утас', value: bookingPhone, href: `tel:${bookingPhone}` },
  { Icon: Clock, label: 'Ажлын цаг', value: 'Өдөр бүр {0}', args: [workingHours] },
  { Icon: Mail, label: 'Имэйл', value: email, href: `mailto:${email}` },
];

const button = 'inline-flex h-13 items-center gap-2 rounded-full px-6 text-base font-bold sm:text-lg';

export default async function ContactPage() {
  const t = await getT();
  return (
    <div className="mx-auto max-w-7xl px-4 pt-12 pb-20 sm:px-8 md:pt-16">
      <h1 className="font-display text-4xl md:text-5xl">{t('Холбоо барих')}</h1>
      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[0.8fr_1fr] lg:gap-16">
        <div>
          <dl className="space-y-6">
            {ROWS.map(({ Icon, label, value, args = [], href }) => (
              <div key={label} className="grid grid-cols-[2.75rem_minmax(0,1fr)] items-center gap-x-4">
                <span className="row-span-2 flex h-11 w-11 items-center justify-center rounded-full bg-lilac text-violet"><Icon className="h-5 w-5" /></span>
                <dt className="text-base text-muted-foreground">{t(label)}</dt>
                <dd className="col-start-2 text-base font-semibold wrap-anywhere min-[23rem]:text-lg">
                  {href ? <a href={href} className="hover:text-primary hover:underline">{value}</a> : t(value, ...args)}
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href={map.directions} target="_blank" rel="noopener" className={`${button} bg-primary text-primary-foreground hover:bg-primary/90`}><Navigation className="h-5 w-5" /> {t('Зам заалгах')}</a>
            <a href={facebook} target="_blank" rel="noopener" className={`${button} border border-primary text-primary hover:bg-primary/5`}>Facebook</a>
          </div>
        </div>
        <iframe
          src={`${map.embed}&hl=${t.lang}`}
          title={t('Aroma Spa газрын зураг дээр')}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-96 w-full rounded-3xl border-0 bg-lilac-soft lg:h-[32rem]"
        />
      </div>
    </div>
  );
}
