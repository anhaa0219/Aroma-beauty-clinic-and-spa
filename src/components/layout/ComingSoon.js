import Link from 'next/link';
import { Phone } from 'lucide-react';
import { salonInfo } from '@/lib/data';

export default function ComingSoon({ title }) {
  const phone = salonInfo.details.bookingPhone;
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-4 py-20 text-center">
      <p className="text-xl font-semibold text-primary">{title}</p>
      <h1 className="mt-2 text-5xl font-extrabold tracking-tight md:text-6xl">Тун удахгүй</h1>
      <p className="mt-5 max-w-md text-lg text-pretty text-muted-foreground">Энэ хэсгийг бэлтгэж байна. Мэдээлэл авах бол утсаар холбогдоорой.</p>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <a href={`tel:${phone}`} className="inline-flex h-13 items-center gap-2 rounded-full bg-primary px-7 text-lg font-bold text-primary-foreground hover:bg-primary/90">
          <Phone className="h-5 w-5" /> {phone}
        </a>
        <Link href="/services" className="inline-flex h-13 items-center rounded-full border border-primary px-7 text-lg font-bold text-primary hover:bg-primary/5">Үйлчилгээ үзэх</Link>
      </div>
    </div>
  );
}
