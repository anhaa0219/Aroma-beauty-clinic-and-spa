import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import StickyAction from '@/components/layout/StickyAction';
import { CART_ON } from '@/lib/features';
import AddToCart from '@/components/shop/AddToCart';
import BuyPanel from '@/components/shop/BuyPanel';
import Price from '@/components/shop/Price';
import RatingLine from '@/components/reviews/RatingLine';
import Reviews from '@/components/reviews/Reviews';
import ProductPhoto from '@/components/shop/ProductPhoto';
import { safeRatings } from '@/lib/reviewStore';
import { shopGroupOf } from '@/lib/products';
import { getCachedProduct, getCachedShopSettings } from '@/lib/shopService';
import { formatMoney } from '@/lib/formatters';
import { getT } from '@/lib/getT';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const product = await getCachedProduct((await params).id);
  if (!product) return {};
  const t = await getT();
  return {
    title: `${product.brand} ${t(product.name)}`.trim(),
    description: t(product.tagline) || t(product.description).slice(0, 160),
    openGraph: { images: [product.image] },
  };
}

export default async function ProductPage({ params }) {
  const t = await getT();
  const product = await getCachedProduct((await params).id);
  if (!product) notFound();
  const [settings, ratings] = await Promise.all([getCachedShopSettings(), safeRatings()]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-4 pb-20 md:pt-8">
      <Link href="/shop" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-primary">
        <ChevronLeft className="h-4 w-4" />{' '}{t('Бүтээгдэхүүн')}</Link>

      <div className="mt-2 grid items-start gap-8 md:grid-cols-2 lg:gap-14">
        <ProductPhoto
          product={product}
          priority
          sizes="(min-width: 1152px) 550px, (min-width: 768px) 50vw, 100vw"
          className="aspect-square rounded-3xl md:sticky md:top-28"
        />

        <div className="min-w-0">
          {product.brand && <Link href={`/shop?brand=${shopGroupOf(product.brand)}`} className="inline-flex min-h-11 items-center text-sm font-semibold tracking-[0.18em] text-primary hover:underline">{product.brand}</Link>}
          <h1 className="mt-2 text-3xl font-display leading-tight text-balance lg:text-4xl">{t(product.name)}</h1>
          <p className="mt-3 text-lg text-pretty text-muted-foreground empty:hidden">{t(product.tagline)}</p>
          <RatingLine rating={ratings[`product:${product.id}`]} className="mt-3" />
          <div className="mt-6">
            <Price product={product} large />
            <p className="mt-1 text-sm text-muted-foreground">
              {[t(product.size), product.available > 0 && t('Үлдэгдэл {0} ширхэг', product.available)].filter(Boolean).join(' · ')}
            </p>
          </div>

          <StickyAction
            bar={product.available > 0 && (
              <div className="flex items-center justify-between gap-4">
                <b className="text-xl font-extrabold tabular-nums">{formatMoney(product.price)}</b>
                {CART_ON ? (
                  <AddToCart product={{ id: product.id, name: product.name, available: product.available }} />
                ) : (
                  <a href="#buy" className="inline-flex h-13 items-center rounded-full bg-primary px-6 text-base font-bold text-primary-foreground">{t('Худалдан авах')}</a>
                )}
              </div>
            )}
          >
            <BuyPanel product={product} settings={settings} />
          </StickyAction>

          <p className="mt-10 max-w-prose leading-relaxed text-pretty whitespace-pre-line">{t(product.description)}</p>

          {product.usage && (
            <section className="mt-8">
              <h2 className="font-bold">{t('Хэрэглэх заавар')}</h2>
              <p className="mt-1.5 max-w-prose text-pretty whitespace-pre-line text-muted-foreground">{t(product.usage)}</p>
            </section>
          )}
          {product.notice && <p className="mt-6 max-w-prose text-sm text-pretty text-muted-foreground">{t(product.notice)}</p>}
        </div>
      </div>
      <Reviews kind="product" id={product.id} />
    </div>
  );
}
