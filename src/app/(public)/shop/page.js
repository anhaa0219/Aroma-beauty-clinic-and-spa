import Link from 'next/link';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { CART_ON } from '@/lib/features';
import AddToCart from '@/components/shop/AddToCart';
import Price from '@/components/shop/Price';
import RatingLine from '@/components/reviews/RatingLine';
import { BRAND_LOGOS, BrandLogo } from '@/components/layout/BrandLogos';
import ProductPhoto from '@/components/shop/ProductPhoto';
import { groupProducts } from '@/lib/products';
import { safeRatings } from '@/lib/reviewStore';
import { getCachedShopSettings, getCachedProducts } from '@/lib/shopService';
import { getT } from '@/lib/getT';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const t = await getT();
  return { title: t('Бүтээгдэхүүн'), description: t('Aroma Beauty Clinic & Spa-ийн арьс арчилгааны бүтээгдэхүүн, онлайн дэлгүүр.') };
}

function Featured({ product, t, rating }) {
  return (
    <Link
      href={`/shop/${product.id}`}
      className="group grid overflow-hidden rounded-3xl border border-border bg-card transition-shadow hover:shadow-xl hover:shadow-primary/10 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-primary md:grid-cols-2"
    >
      <ProductPhoto product={product} priority sizes="(min-width: 1152px) 560px, (min-width: 768px) 50vw, 100vw" className="aspect-square md:aspect-auto md:min-h-[30rem]" />
      <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-12">
        {product.brand && <p className="text-sm font-semibold tracking-[0.18em] text-primary">{product.brand}</p>}
        <h2 className="mt-2 text-3xl font-display leading-tight text-balance lg:text-4xl">{t(product.name)}</h2>
        <p className="mt-3 text-pretty text-muted-foreground">{t(product.tagline)}</p>
        <RatingLine rating={rating} className="mt-3" />
        <div className="mt-6">
          <Price product={product} large />
          <p className="mt-1 text-sm text-muted-foreground">{t(product.size)}</p>
        </div>
        <span className="mt-8 inline-flex h-13 items-center justify-center gap-2 self-start rounded-full bg-primary px-8 font-bold text-primary-foreground max-sm:w-full">
          {!product.available ? t('Дэлгэрэнгүй') : t('Худалдан авах')}
          <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
        </span>
      </div>
    </Link>
  );
}

function Item({ product: p, t, rating }) {
  return (
    <li className="relative">
      <Link
        href={`/shop/${p.id}`}
        className="group flex h-full flex-col rounded-2xl focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-primary"
      >
        <ProductPhoto product={p} sizes="(min-width: 1024px) 270px, 50vw" className="aspect-square rounded-2xl" />
        <p className="mt-4 text-sm font-semibold tracking-[0.14em] text-primary empty:hidden">{p.brand}</p>
        <h3 className="mt-1 mb-2 font-bold leading-snug text-pretty">{t(p.name)}</h3>
        <RatingLine rating={rating} className="mb-2" />
        <div className="mt-auto"><Price product={p} /></div>
      </Link>
      {CART_ON && p.available > 0 && (
        <div className="pointer-events-none absolute inset-x-0 top-0 flex aspect-square items-end justify-end p-3">
          <AddToCart product={{ id: p.id, name: p.name, available: p.available }} round className="pointer-events-auto" />
        </div>
      )}
    </li>
  );
}

export default async function ShopPage({ searchParams }) {
  const t = await getT();
  const { brand } = await searchParams;
  const [products, { deliveryEnabled }, ratings] = await Promise.all([getCachedProducts(), getCachedShopSettings(), safeRatings()]);

  const groups = groupProducts(products);
  const chosen = groups.find((g) => g.key === brand);
  const only = products.length === 1 ? products[0] : null; // a shop with one product shows it large
  const tabs = [{ key: '', label: 'Бүгд', count: products.length }, ...groups.map((g) => ({ ...g, count: g.products.length }))];

  return (
    <div className="w-full">
      <header className="mx-auto max-w-6xl px-4 pt-12 pb-8 md:pt-16 md:pb-10">
        <h1 className="font-display text-4xl text-balance text-foreground md:text-5xl">{t('Бүтээгдэхүүн')}</h1>
        <p className="mt-3 max-w-xl text-lg text-pretty text-muted-foreground">{t('Манай мэргэжилтнүүдийн сонгосон арчилгааг гэртээ үргэлжлүүлээрэй.')}{' '}
          {deliveryEnabled ? t('Онлайнаар төлж, салоноос эсвэл хүргэлтээр аваарай.') : t('QPay-ээр төлж, салон дээрээс аваарай.')}
        </p>
      </header>

      <div className="mx-auto max-w-6xl px-4 pb-20">
        {!products.length ? (
          <div className="flex flex-col items-center rounded-3xl bg-muted px-6 py-20 text-center">
            <ShoppingBag className="mb-5 h-10 w-10 text-primary" />
            <h2 className="text-2xl font-bold">{t('Тун удахгүй')}</h2>
            <p className="mt-2 max-w-md text-muted-foreground">{t('Бүтээгдэхүүний талаар салон дээр эсвэл утсаар лавлана уу.')}</p>
          </div>
        ) : (
          <>
            {only && <Featured product={only} t={t} rating={ratings[`product:${only.id}`]} />}

            {!only && groups.length > 1 && (
              <nav aria-label={t('Брэнд')} className="mb-10 flex flex-wrap gap-2">
                {tabs.map((tab) => {
                  const active = tab.key === (chosen?.key || '');
                  return (
                    <Link
                      key={tab.key}
                      href={tab.key ? `/shop?brand=${tab.key}` : '/shop'}
                      scroll={false}
                      aria-current={active ? 'page' : undefined}
                      className={`inline-flex h-12 items-center rounded-full px-4 text-base font-bold whitespace-nowrap transition-colors sm:px-5 ${active ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-primary/10'}`}
                    >
                      {t(tab.label)} <span className="ml-2 font-semibold tabular-nums opacity-70">{tab.count}</span>
                    </Link>
                  );
                })}
              </nav>
            )}
            {!only && (chosen ? [chosen] : groups).map((g) => (
              <section key={g.key} aria-label={t(g.label)} className="mb-16 last:mb-0">
                {groups.length > 1 && (chosen ? BRAND_LOGOS[g.key] : true) && (
                  <h2 className="mb-6 flex min-h-20 items-end border-b border-border pb-4 font-display text-3xl md:text-4xl">
                    {BRAND_LOGOS[g.key] ? <BrandLogo brand={g.key} className={g.key === 'eve-taylor' ? 'h-20 md:h-24' : 'h-12 md:h-15'} /> : t(g.label)}
                  </h2>
                )}
                <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
                  {g.products.map((p) => <Item key={p.id} product={p} t={t} rating={ratings[`product:${p.id}`]} />)}
                </ul>
              </section>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
