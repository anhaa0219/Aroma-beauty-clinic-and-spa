import { redirect } from 'next/navigation';

// Booking is a single page now; older links keep their selection
export default async function OldBookingStep({ searchParams }) {
  const { items, serviceId, date, time } = await searchParams;
  const query = new URLSearchParams(
    Object.entries({ items, serviceId, date, time }).filter(([, v]) => typeof v === 'string')
  );
  redirect(`/booking?${query}`);
}
