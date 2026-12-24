import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import PromoPoster from '@/components/home/PromoPoster';
import RatingLine from '@/components/reviews/RatingLine';
import Price from '@/components/shop/Price';
import ProductPhoto from '@/components/shop/ProductPhoto';
import { formatDate, formatMoney } from '@/lib/formatters';
import { SERVICE_CATEGORIES, isBookedOnline } from '@/lib/serviceCategories';
import { salonInfo } from '@/lib/data';
import { getT } from '@/lib/getT';

const focus = 'focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-primary';

export async function ProductCard({ product, rating }) {
  const t = await getT();
  return (
    <Link href={`/shop/${product.id}`} className={`group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-white transition-shadow hover:shadow-lg hover:shadow-primary/10 ${focus}`}>
      <ProductPhoto product={product} sizes="320px" className="aspect-[5/4]" />
      <span className="flex flex-1 flex-col p-4 sm:p-5">
        {product.brand && <span className="text-sm font-semibold tracking-[0.14em] text-primary">{product.brand}</span>}
        <span className="mt-1 mb-3 line-clamp-3 text-base leading-snug sm:text-lg font-bold">{t(product.name)}</span>
        <RatingLine rating={rating} className="-mt-2 mb-3" />
        <span className="mt-auto flex items-end justify-between gap-3">
          <Price product={product} />
          <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground sm:flex">
            <ArrowRight className="h-5 w-5" />
          </span>
        </span>
      </span>
    </Link>
  );
}

/** A single product gets one wide card instead of a row. */
export async function ProductSpotlight({ product, rating }) {
  const t = await getT();
  return (
    <Link href={`/shop/${product.id}`} className={`group grid overflow-hidden rounded-3xl border border-border bg-white transition-shadow hover:shadow-lg hover:shadow-primary/10 sm:grid-cols-2 ${focus}`}>
      <ProductPhoto product={product} sizes="(min-width: 640px) 600px, 100vw" className="aspect-[5/4] sm:aspect-auto sm:min-h-80" />
      <span className="flex flex-col justify-center p-6 lg:p-10">
        {product.brand && <span className="text-sm font-semibold tracking-[0.14em] text-primary">{product.brand}</span>}
        <span className="mt-1 text-2xl leading-tight font-extrabold text-balance lg:text-3xl">{t(product.name)}</span>
        {product.tagline && <span className="mt-2 text-base text-muted-foreground">{t(product.tagline)}</span>}
        <RatingLine rating={rating} className="mt-3" />
        <span className="mt-5"><Price product={product} large /></span>
        <span className="mt-6 inline-flex h-12 items-center justify-center gap-2 self-start rounded-full bg-primary px-7 font-bold text-primary-foreground">{t('Худалдан авах')}{' '}<ArrowRight className="h-5 w-5" />
        </span>
      </span>
    </Link>
  );
}

export async function ServiceCard({ service, rating }) {
  const t = await getT();
  const category = SERVICE_CATEGORIES.find((c) => c.key === service.category)?.label;
  return (
    <div className="flex h-full flex-col rounded-3xl border border-border bg-white p-6">
      <p className="text-base font-semibold text-primary">{t(category)}</p>
      <h3 className="mt-1 text-xl leading-snug font-bold text-pretty"><Link href={`/services/${service.id}`} className="hover:text-primary">{t(service.name)}</Link></h3>
      <RatingLine rating={rating} className="mt-1.5" />
      <p className="mt-1 mb-6 text-base text-muted-foreground">{service.durationMinutes}{' '}{t('минут')}</p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
        <span className="text-lg font-extrabold tabular-nums">{service.price ? formatMoney(service.price) : t('Үнэ лавлах')}</span>
        {isBookedOnline(service) ? (
          <Link href={`/booking?serviceId=${service.id}`} className={`inline-flex h-11 items-center rounded-full bg-primary px-5 font-bold text-primary-foreground hover:bg-primary/90 ${focus}`}>{t('Захиалах')}</Link>
        ) : (
          <a href={`tel:${salonInfo.details.bookingPhone}`} className={`inline-flex h-11 items-center rounded-full bg-primary px-5 font-bold text-primary-foreground hover:bg-primary/90 ${focus}`}>{t('Залгах')}</a>
        )}
      </div>
    </div>
  );
}

async function ActionLink({ action, className }) {
  const t = await getT();
  const Tag = action.href.startsWith('/') ? Link : 'a';
  return <Tag href={action.href} className={`${className} ${focus}`}>{t(action.label)} <ArrowRight className="h-5 w-5" /></Tag>;
}

const kindOf = (item, t) => [t(item.promo ? 'Урамшуулал' : 'Мэдээ'), item.endsAt && t('{0} хүртэл', formatDate(item.endsAt, t.lang))].filter(Boolean).join(' · ');

/** The most important item, at the top of the page. */
export async function SpecialCard({ item }) {
  const t = await getT();
  const title = t(item.title);
  return (
    <article id="offer" className="scroll-mt-28 overflow-hidden rounded-3xl bg-white shadow-xl shadow-violet/15">
      {item.image && <PromoPoster src={item.image} alt={title} />}
      <div className="p-6">
        <p className="text-base font-semibold text-violet">{kindOf(item, t)}</p>
        <h2 className="mt-1 text-xl leading-snug font-bold text-balance first-letter:uppercase">{title}</h2>
        {item.text && <p className="mt-2 text-base leading-relaxed whitespace-pre-line text-muted-foreground">{t(item.text)}</p>}
        {item.action && <ActionLink action={item.action} className="mt-4 inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 font-bold text-primary-foreground hover:bg-primary/90" />}
      </div>
    </article>
  );
}

export async function NewsRow({ item }) {
  const t = await getT();
  return (
    <article className="flex flex-1 items-center gap-5 rounded-3xl border border-border bg-card p-5 sm:p-6">
      {item.image && (
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-muted">
          <Image src={item.image} alt="" fill sizes="96px" className="object-cover" />
        </div>
      )}
      <div className="min-w-0">
        <p className="text-base font-semibold text-primary">{kindOf(item, t)}</p>
        <h3 className="mt-1 text-lg leading-snug font-bold">{t(item.title)}</h3>
        {item.text && <p className="mt-1 text-base leading-relaxed whitespace-pre-line text-muted-foreground">{t(item.text)}</p>}
        {item.action && <ActionLink action={item.action} className="mt-2 inline-flex min-h-11 items-center gap-2 font-bold text-primary hover:underline" />}
      </div>
    </article>
  );
}
