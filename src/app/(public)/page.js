import Link from 'next/link';
import { Suspense } from 'react';
import { ArrowRight } from 'lucide-react';
import Drift from '@/components/home/Drift';
import { NewsRow, ProductCard, ProductSpotlight, ServiceCard, SpecialCard } from '@/components/home/HomeCards';
import { salonInfo } from '@/lib/data';
import { homeNews } from '@/lib/newsStore';
import { isClinicCategory } from '@/lib/serviceCategories';
import { getCachedServices } from '@/lib/serviceStore';
import { listProducts } from '@/lib/shopService';
import { getT } from '@/lib/getT';

export const dynamic = 'force-dynamic';

const MAX_PRODUCTS = 5;
const MAX_SERVICES = 5;
const MOVES_FROM = 5; // fewer cards than this stand still

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'DaySpa',
  name: 'Aroma Beauty Clinic & Spa',
  url: 'https://aromaspa.mn',
  telephone: `+976${salonInfo.details.bookingPhone}`,
  address: { '@type': 'PostalAddress', streetAddress: salonInfo.details.location, addressLocality: 'Улаанбаатар', addressCountry: 'MN' },
  openingHours: 'Mo-Su 09:00-20:00',
};

const REASONS = [
  { title: 'Далайн эдгээлт', text: 'Далайн эрдэс бодисоор баялаг Thalgo брэндийн бүтээгдэхүүн арьс, биеийг тань сэргээнэ.' },
  { title: 'Туршлагатай мэргэжилтнүүд', text: 'Гоо сайхны салбарт олон жил ажилласан, гэрчилгээтэй мэргэжилтнүүд үйлчилнэ.' },
  { title: 'Тайван орчин', text: 'Хотын шуугианаас холдож, нам гүм, тохилог орчинд амарна.' },
];

// The page must still open when the database doesn't answer
const loadProducts = () =>
  listProducts().then((list) => list.filter((p) => p.available).sort((a, b) => b.featured - a.featured), (error) => {
    console.error('Home products error:', error);
    return [];
  });

// The treatments the staff marked; otherwise spa ones, starting with one from each category (the clinic menu isn't open yet)
async function loadServices() {
  const services = await getCachedServices().catch(() => []);
  const marked = services.filter((s) => s.featured);
  const seen = new Set();
  const spa = services.filter((s) => s.price && !isClinicCategory(s.category));
  const first = spa.filter((s) => !seen.has(s.category) && seen.add(s.category));
  const picked = marked.length ? marked : [...first, ...spa.filter((s) => !first.includes(s))];
  return picked.slice(0, MAX_SERVICES);
}

const loadNews = (products) =>
  products.then(homeNews).catch((error) => {
    console.error('Home news error:', error);
    return [];
  });

function Section({ title, href, linkLabel, children }) {
  return (
    <section className="pt-14 md:pt-20">
      <div className="mx-auto mb-6 flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 sm:px-8 md:mb-8">
        <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">{title}</h2>
        {href && (
          <Link href={href} className="inline-flex min-h-11 items-center gap-2 text-base font-bold text-primary hover:underline">
            {linkLabel} <ArrowRight className="h-5 w-5" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

const STILL = 'mx-auto max-w-7xl px-4 sm:px-8';

async function Special({ news }) {
  const [item] = await news;
  return item ? <SpecialCard item={item} /> : null;
}

async function Products({ products: promise }) {
  const t = await getT();
  const products = (await promise).slice(0, MAX_PRODUCTS);
  if (!products.length) return null;
  const cards = products.map((p) => <ProductCard key={p.id} product={p} />);
  return (
    <Section title={t('Шилдэг бүтээгдэхүүн')} href="/shop" linkLabel={t('Бүх бүтээгдэхүүн')}>
      {products.length >= MOVES_FROM ? (
        <Drift label={t('Шилдэг бүтээгдэхүүн')} itemClassName="w-[17.5rem] sm:w-80">{cards}</Drift>
      ) : products.length === 1 ? (
        <div className={STILL}><ProductSpotlight product={products[0]} /></div>
      ) : (
        <div className={`${STILL} grid grid-cols-2 gap-4 sm:gap-5 ${{ 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4' }[products.length] || ''}`}>{cards}</div>
      )}
    </Section>
  );
}

// The first item is at the top of the page
async function News({ news }) {
  const t = await getT();
  const items = (await news).slice(1);
  if (!items.length) return null;
  return (
    <Section title={t('Мэдээ, урамшуулал')}>
      <div className={`${STILL} grid gap-5 ${items.length > 1 ? 'lg:grid-cols-2' : ''}`}>{items.map((n) => <NewsRow key={n.id} item={n} />)}</div>
    </Section>
  );
}

async function Services() {
  const t = await getT();
  const services = await loadServices();
  if (!services.length) return null;
  const cards = services.map((s) => <ServiceCard key={s.id} service={s} />);
  return (
    <Section title={t('Онцлох үйлчилгээ')} href="/services" linkLabel={t('Бүх үйлчилгээ')}>
      {services.length >= MOVES_FROM ? (
        <Drift label={t('Онцлох үйлчилгээ')} itemClassName="w-[17.5rem] sm:w-80">{cards}</Drift>
      ) : (
        <div className={`${STILL} grid gap-5 sm:grid-cols-2 ${{ 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4' }[services.length] || ''}`}>{cards}</div>
      )}
    </Section>
  );
}

export default async function HomePage() {
  const t = await getT();
  const products = loadProducts();
  const news = loadNews(products);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Name and buttons on the left, the current promotion on the right */}
      <section className="relative isolate overflow-hidden">
        <div
          className="absolute inset-0 -z-10 hidden bg-cover bg-center md:block"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?q=80&w=2070&auto=format&fit=crop')" }}
        />
        <div
          className="absolute inset-0 -z-10 bg-cover bg-center md:hidden"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1544161515-4ab6ce6db874?q=80&w=1000&auto=format&fit=crop')" }}
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-b from-black/65 via-black/35 to-black/45" />

        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-8 md:py-16 lg:min-h-[38rem] lg:grid-cols-[1.3fr_1fr] lg:gap-16">
          <div>
            <h1 className="text-5xl leading-[1.05] font-extrabold tracking-tight text-balance text-white sm:text-6xl xl:text-7xl">
              Aroma Beauty Clinic & Spa
            </h1>
            <div className="mt-8 flex flex-wrap gap-2 sm:gap-3 md:mt-10">
              <Link href="/booking" className="inline-flex h-13 items-center rounded-full bg-primary px-4 text-base sm:px-7 sm:text-lg font-bold text-primary-foreground hover:bg-primary/90 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white">{t('Цаг захиалах')}</Link>
              <Link href="/shop" className="inline-flex h-13 items-center rounded-full bg-white px-4 text-base sm:px-7 sm:text-lg font-bold text-primary hover:bg-white/90 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white">{t('Бүтээгдэхүүн')}</Link>
            </div>
          </div>
          <Suspense fallback={<div className="h-80 lg:h-[28rem]" />}>
            <Special news={news} />
          </Suspense>
        </div>
      </section>

      <Suspense fallback={<div className="h-[36rem]" />}>
        <Products products={products} />
      </Suspense>
      <Suspense fallback={null}>
        <News news={news} />
      </Suspense>
      <Suspense fallback={null}>
        <Services />
      </Suspense>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-8 md:py-24">
        <dl className="grid gap-8 border-t border-border pt-10 md:grid-cols-3 md:gap-12">
          {REASONS.map((r) => (
            <div key={r.title}>
              <dt className="text-xl font-bold">{t(r.title)}</dt>
              <dd className="mt-2 text-base leading-relaxed text-muted-foreground">{t(r.text)}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
