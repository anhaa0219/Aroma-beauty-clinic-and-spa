import Link from 'next/link';
import { salonInfo } from '@/lib/data';

const className =
  'bg-primary text-primary-foreground px-5 py-2.5 rounded-md text-sm font-medium hover:opacity-90 transition-opacity shadow-sm whitespace-nowrap';

// Treatments without a fixed price can't be paid online → call the salon
export default function BookButton({ service }) {
  return service.price ? (
    <Link href={`/booking?serviceId=${service.id}`} className={className}>Захиалах</Link>
  ) : (
    <a href={`tel:${salonInfo.details.bookingPhone}`} className={className}>Залгах</a>
  );
}
