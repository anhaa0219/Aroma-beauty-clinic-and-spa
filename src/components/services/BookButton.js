'use client';

import Link from 'next/link';
import { salonInfo } from '@/lib/data';
import { isBookedOnline } from '@/lib/serviceCategories';
import { useT } from '@/components/LangProvider';

const base =
  'inline-flex items-center rounded-full bg-primary font-bold whitespace-nowrap text-primary-foreground hover:bg-primary/90';

export default function BookButton({ service, large = false }) {
  const t = useT();
  const className = `${base} ${large ? 'h-13 px-8 text-lg' : 'h-11 px-5 text-base'}`;
  return isBookedOnline(service) ? (
    <Link href={`/booking?serviceId=${service.id}`} className={className}>{t('Захиалах')}</Link>
  ) : (
    <a href={`tel:${salonInfo.details.bookingPhone}`} className={className}>{t('Залгах')}</a>
  );
}
