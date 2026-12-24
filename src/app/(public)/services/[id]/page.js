import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronLeft, Clock } from 'lucide-react';
import StickyAction from '@/components/layout/StickyAction';
import RatingLine from '@/components/reviews/RatingLine';
import Reviews from '@/components/reviews/Reviews';
import BookButton from '@/components/services/BookButton';
import { formatMoney } from '@/lib/formatters';
import { getT } from '@/lib/getT';
import { safeRatings } from '@/lib/reviewStore';
import { SERVICE_CATEGORIES } from '@/lib/serviceCategories';
import { getCachedServices } from '@/lib/serviceStore';
import { servicePhoto } from '@/lib/stockPhotos';

export const dynamic = 'force-dynamic';

const find = async (params) => {
  const { id } = await params;
  return (await getCachedServices()).find((s) => s.id === id);
};

export async function generateMetadata({ params }) {
  const service = await find(params);
  if (!service) return {};
  const t = await getT();
  return { title: t(service.name), description: t(service.description).slice(0, 160) };
}

export default async function ServicePage({ params }) {
  const t = await getT();
  const [service, ratings] = await Promise.all([find(params), safeRatings()]);
  if (!service) notFound();
  const category = SERVICE_CATEGORIES.find((c) => c.key === service.category);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-4 pb-20 sm:px-8 md:pt-8">
      <Link href={`/services?type=${encodeURIComponent(service.category)}`} className="inline-flex min-h-11 items-center gap-1 text-base font-semibold text-muted-foreground hover:text-primary">
        <ChevronLeft className="h-4 w-4" /> {t('Үйлчилгээ')}
      </Link>
      <div className="mt-2 grid items-center gap-8 md:grid-cols-[0.8fr_1fr] lg:gap-16">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-lilac md:arch-4/5">
          <Image src={servicePhoto(service)} alt="" fill preload sizes="(min-width: 768px) 440px, 100vw" className="object-cover" />
        </div>
        <div className="min-w-0">
          <p className="text-base font-semibold text-violet">{t(category?.label)}</p>
          <h1 className="mt-2 font-display text-3xl leading-tight text-balance lg:text-[2.75rem]">{t(service.name)}</h1>
          <RatingLine rating={ratings[`service:${service.id}`]} className="mt-3" />
          {service.description && <p className="mt-5 max-w-prose text-lg leading-relaxed text-pretty whitespace-pre-line text-muted-foreground">{t(service.description)}</p>}
          <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-1">
            <span className="text-3xl font-extrabold tracking-tight text-primary tabular-nums">{service.price ? formatMoney(service.price) : t('Үнэ лавлах')}</span>
            <span className="inline-flex items-center gap-1.5 text-lg text-muted-foreground"><Clock className="h-5 w-5" /> {service.durationMinutes} {t('минут')}</span>
          </p>
          <StickyAction
            bar={(
              <div className="flex items-center justify-between gap-4">
                <b className="text-xl font-extrabold tabular-nums">{service.price ? formatMoney(service.price) : t('Үнэ лавлах')}</b>
                <BookButton service={service} large />
              </div>
            )}
          >
            <div className="mt-7"><BookButton service={service} large /></div>
          </StickyAction>
        </div>
      </div>
      <Reviews kind="service" id={service.id} />
    </div>
  );
}
