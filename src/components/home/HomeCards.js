import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Price from '@/components/shop/Price';
import ProductPhoto from '@/components/shop/ProductPhoto';
import { formatDateMn, formatMoney } from '@/lib/formatters';
import { SERVICE_CATEGORIES } from '@/lib/serviceCategories';
import { salonInfo } from '@/lib/data';

const focus = 'focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-primary';

export function ProductCard({ product }) {
  return (
    <Link href={`/shop/${product.id}`} className={`group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-white transition-shadow hover:shadow-lg hover:shadow-primary/10 ${focus}`}>
      <ProductPhoto product={product} sizes="320px" className="aspect-[5/4]" />
      <span className="flex flex-1 flex-col p-4 sm:p-5">
        {product.brand && <span className="text-sm font-semibold tracking-[0.14em] text-primary">{product.brand}</span>}
        <span className="mt-1 mb-3 line-clamp-3 text-base leading-snug sm:text-lg font-bold">{product.name}</span>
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
export function ProductSpotlight({ product }) {
  return (
    <Link href={`/shop/${product.id}`} className={`group grid overflow-hidden rounded-3xl border border-border bg-white transition-shadow hover:shadow-lg hover:shadow-primary/10 sm:grid-cols-2 ${focus}`}>
      <ProductPhoto product={product} sizes="(min-width: 640px) 600px, 100vw" className="aspect-[5/4] sm:aspect-auto sm:min-h-80" />
      <span className="flex flex-col justify-center p-6 lg:p-10">
        {product.brand && <span className="text-sm font-semibold tracking-[0.14em] text-primary">{product.brand}</span>}
        <span className="mt-1 text-2xl leading-tight font-extrabold text-balance lg:text-3xl">{product.name}</span>
        {product.tagline && <span className="mt-2 text-base text-muted-foreground">{product.tagline}</span>}
        <span className="mt-5"><Price product={product} large /></span>
        <span className="mt-6 inline-flex h-12 items-center justify-center gap-2 self-start rounded-full bg-primary px-7 font-bold text-primary-foreground">
          Худалдан авах <ArrowRight className="h-5 w-5" />
        </span>
      </span>
    </Link>
  );
}

export function ServiceCard({ service }) {
  const category = SERVICE_CATEGORIES.find((c) => c.key === service.category)?.label;
  return (
    <div className="flex h-full flex-col rounded-3xl border border-border bg-white p-6">
      <p className="text-base font-semibold text-primary">{category}</p>
      <h3 className="mt-1 text-xl leading-snug font-bold text-pretty">{service.name}</h3>
      <p className="mt-1 mb-6 text-base text-muted-foreground">{service.durationMinutes} минут</p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
        <span className="text-lg font-extrabold tabular-nums">{service.price ? formatMoney(service.price) : 'Үнэ лавлах'}</span>
        {service.price ? (
          <Link href={`/booking?serviceId=${service.id}`} className={`inline-flex h-11 items-center rounded-full bg-primary px-5 font-bold text-primary-foreground hover:bg-primary/90 ${focus}`}>Захиалах</Link>
        ) : (
          <a href={`tel:${salonInfo.details.bookingPhone}`} className={`inline-flex h-11 items-center rounded-full bg-primary px-5 font-bold text-primary-foreground hover:bg-primary/90 ${focus}`}>Залгах</a>
        )}
      </div>
    </div>
  );
}

function ActionLink({ action, className }) {
  const Tag = action.href.startsWith('/') ? Link : 'a';
  return <Tag href={action.href} className={`${className} ${focus}`}>{action.label} <ArrowRight className="h-5 w-5" /></Tag>;
}

const kindOf = (item) => `${item.promo ? 'Урамшуулал' : 'Мэдээ'}${item.endsAt ? ` · ${formatDateMn(item.endsAt)} хүртэл` : ''}`;
const photoOf = (item) => ({ ...item, brand: '', name: '', available: 1 });

/** The most important item, in front of the photo at the top of the page. */
export function SpecialCard({ item }) {
  return (
    <article className="w-full overflow-hidden rounded-3xl bg-white shadow-2xl shadow-black/25">
      {item.image && <ProductPhoto product={photoOf(item)} priority sizes="(min-width: 1024px) 480px, 100vw" className="aspect-[16/9]" />}
      <div className="p-6 sm:p-8">
        <p className="text-base font-semibold text-primary">{kindOf(item)}</p>
        <h2 className="mt-1 text-2xl leading-tight font-extrabold text-balance">{item.title}</h2>
        {item.text && <p className="mt-2 text-base leading-relaxed whitespace-pre-line text-muted-foreground">{item.text}</p>}
        {item.action && <ActionLink action={item.action} className="mt-5 inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 font-bold text-primary-foreground hover:bg-primary/90" />}
      </div>
    </article>
  );
}

export function NewsRow({ item }) {
  return (
    <article className="flex flex-1 items-center gap-5 rounded-3xl border border-border bg-card p-5 sm:p-6">
      {item.image && (
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-muted">
          <Image src={item.image} alt="" fill sizes="96px" className="object-cover" />
        </div>
      )}
      <div className="min-w-0">
        <p className="text-base font-semibold text-primary">{kindOf(item)}</p>
        <h3 className="mt-1 text-lg leading-snug font-bold">{item.title}</h3>
        {item.text && <p className="mt-1 text-base leading-relaxed whitespace-pre-line text-muted-foreground">{item.text}</p>}
        {item.action && <ActionLink action={item.action} className="mt-2 inline-flex min-h-11 items-center gap-2 font-bold text-primary hover:underline" />}
      </div>
    </article>
  );
}
