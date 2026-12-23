'use client';

import Link from 'next/link';
import { salonInfo } from '@/lib/data';
import { useT } from '@/components/LangProvider';

const className =
  'inline-flex h-11 items-center rounded-full bg-primary px-5 text-base font-bold whitespace-nowrap text-primary-foreground hover:bg-primary/90';

// Treatments without a fixed price can't be paid online → call the salon
export default function BookButton({ service }) {
  const t = useT();
  return service.price ? (
    <Link href={`/booking?serviceId=${service.id}`} className={className}>{t('Захиалах')}</Link>
  ) : (
    <a href={`tel:${salonInfo.details.bookingPhone}`} className={className}>{t('Залгах')}</a>
  );
}
