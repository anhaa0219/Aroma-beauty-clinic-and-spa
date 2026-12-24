import Link from 'next/link';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { CART_ON } from '@/lib/features';
import AddToCart from '@/components/shop/AddToCart';
import Price from '@/components/shop/Price';
import RatingLine from '@/components/reviews/RatingLine';
import ProductPhoto from '@/components/shop/ProductPhoto';
import { safeRatings } from '@/lib/reviewStore';
import { getCachedShopSettings, getCachedProducts } from '@/lib/shopService';
import { getT } from '@/lib/getT';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const t = await getT();
  return { title: t('Бүтээгдэхүүн'), description: t('Aroma Beauty Clinic & Spa-ийн арьс арчилгааны бүтээгдэхүүн, онлайн дэлгүүр.') };
}

export default async function ShopPage() {
  const t = await getT();
  const [[featured, ...rest], { deliveryEnabled }, ratings] = await Promise.all([getCachedProducts(), getCachedShopSettings(), safeRatings()]);

  return (
    <div className="w-full">
      <header className="mx-auto max-w-6xl px-4 pt-12 pb-8 md:pt-16 md:pb-10">
        <h1 className="font-display text-4xl text-balance text-foreground md:text-5xl">{t('Бүтээгдэхүүн')}</h1>
        <p className="mt-3 max-w-xl text-lg text-pretty text-muted-foreground">{t('Манай мэргэжилтнүүдийн сонгосон арчилгааг гэртээ үргэлжлүүлээрэй.')}{' '}
          {deliveryEnabled ? t('Онлайнаар төлж, салоноос эсвэл хүргэлтээр аваарай.') : t('QPay-ээр төлж, салон дээрээс аваарай.')}
        </p>
      </header>

      <div className="mx-auto max-w-6xl px-4 pb-20">
        {!featured ? (
          <div className="flex flex-col items-center rounded-3xl bg-muted px-6 py-20 text-center">
            <ShoppingBag className="mb-5 h-10 w-10 text-primary" />
            <h2 className="text-2xl font-bold">{t('Тун удахгүй')}</h2>
            <p className="mt-2 max-w-md text-muted-foreground">{t('Бүтээгдэхүүний талаар салон дээр эсвэл утсаар лавлана уу.')}</p>
          </div>
        ) : (
          <>
            <Link
              href={`/shop/${featured.id}`}
              className="group grid overflow-hidden rounded-3xl border border-border bg-card transition-shadow hover:shadow-xl hover:shadow-primary/10 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-primary md:grid-cols-2"
            >
              <ProductPhoto product={featured} priority sizes="(min-width: 1152px) 560px, (min-width: 768px) 50vw, 100vw" className="aspect-square md:aspect-auto md:min-h-[30rem]" />
              <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-12">
                {featured.brand && <p className="text-sm font-semibold tracking-[0.18em] text-primary">{featured.brand}</p>}
                <h2 className="mt-2 text-3xl font-display leading-tight text-balance lg:text-4xl">{t(featured.name)}</h2>
                <p className="mt-3 text-pretty text-muted-foreground">{t(featured.tagline)}</p>
                <RatingLine rating={ratings[`product:${featured.id}`]} className="mt-3" />
                <div className="mt-6">
                  <Price product={featured} large />
                  <p className="mt-1 text-sm text-muted-foreground">{t(featured.size)}</p>
                </div>
                <span className="mt-8 inline-flex h-13 items-center justify-center gap-2 self-start rounded-full bg-primary px-8 font-bold text-primary-foreground max-sm:w-full">
                  {!featured.available ? t('Дэлгэрэнгүй') : t('Худалдан авах')}
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                </span>
              </div>
            </Link>

            {rest.length > 0 && (
              <ul className="mt-6 grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
                {rest.map((p) => (
                  <li key={p.id} className="relative">
                    <Link
                      href={`/shop/${p.id}`}
                      className="group flex h-full flex-col rounded-2xl focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-primary"
                    >
                      <ProductPhoto product={p} sizes="(min-width: 1024px) 270px, 50vw" className="aspect-square rounded-2xl" />
                      <p className="mt-4 text-sm font-semibold tracking-[0.14em] text-primary empty:hidden">{p.brand}</p>
                      <h2 className="mt-1 mb-2 font-bold leading-snug text-pretty">{t(p.name)}</h2>
                      <RatingLine rating={ratings[`product:${p.id}`]} className="mb-2" />
                      <div className="mt-auto"><Price product={p} /></div>
                    </Link>
                    {CART_ON && p.available > 0 && (
                      <div className="pointer-events-none absolute inset-x-0 top-0 flex aspect-square items-end justify-end p-3">
                        <AddToCart product={{ id: p.id, name: p.name, available: p.available }} round className="pointer-events-auto" />
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}
