import { Suspense } from 'react';
import Navbar from '@/components/layout/Navbar';
import BookingFlow from '@/components/booking/BookingFlow';
import { getCachedServices } from '@/lib/serviceStore';
import { getT } from '@/lib/getT';

export const dynamic = 'force-dynamic';

export default async function BookingPage() {
  const t = await getT();
  const services = await getCachedServices();
  return (
    <div className="w-full min-h-screen flex flex-col bg-lilac-soft">
      <Navbar />
      <Suspense fallback={<div className="py-24 text-center text-primary">{t('Ачаалж байна...')}</div>}>
        <BookingFlow services={services} />
      </Suspense>
    </div>
  );
}
