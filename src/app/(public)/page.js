import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { ArrowRight } from 'lucide-react';
import FinderLink from '@/components/finder/FinderLink';
import GiftCard from '@/components/gift/GiftCard';
import BrandLogos from '@/components/layout/BrandLogos';
import Drift from '@/components/home/Drift';
import { NewsRow, ProductCard, ProductSpotlight, ServiceCard, SpecialCard } from '@/components/home/HomeCards';
import ReviewCard from '@/components/reviews/ReviewCard';
import { salonInfo } from '@/lib/data';
import { homeNews } from '@/lib/newsStore';
import { latestReviews, safeRatings } from '@/lib/reviewStore';
import { PHOTOS } from '@/lib/stockPhotos';
import { mixProducts } from '@/lib/products';
import { isBookedOnline } from '@/lib/serviceCategories';
import { getCachedServices } from '@/lib/serviceStore';
import { getCachedProducts } from '@/lib/shopService';
import { getT } from '@/lib/getT';

export const dynamic = 'force-dynamic';

const MAX_PRODUCTS = 5;
const MAX_SERVICES = 6;
const MAX_REVIEWS = 3;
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

const TREATMENTS = [
  { type: 'Body Spa', label: 'Биеийн спа', hint: 'Массаж, спа багц', photo: PHOTOS.body },
  { type: 'Facial', label: 'Нүүрний арчилгаа', hint: 'Чийгшүүлэх, залуужуулах', photo: PHOTOS.facial },
  { type: 'Hair', label: 'Үс, хуйх', hint: 'Гүн цэвэрлэгээ', photo: PHOTOS.hair },
  { href: '/clinic', label: 'Клиник', hint: 'Тун удахгүй', photo: PHOTOS.clinic },
];

const REASONS = [
  { title: 'Далайн эдгээлт', text: 'Далайн эрдэс бодисоор баялаг Thalgo брэндийн бүтээгдэхүүн арьс, биеийг тань сэргээнэ.' },
  { title: 'Туршлагатай мэргэжилтнүүд', text: 'Гоо сайхны салбарт олон жил ажилласан, гэрчилгээтэй мэргэжилтнүүд үйлчилнэ.' },
  { title: 'Тайван орчин', text: 'Хотын шуугианаас холдож, нам гүм, тохилог орчинд амарна.' },
];

// The page must still open when the database doesn't answer
const loadProducts = () =>
  getCachedProducts().then((list) => list.filter((p) => p.available), (error) => {
    console.error('Home products error:', error);
    return [];
  });

// The treatments the staff marked; otherwise spa ones, starting with one from each category (the clinic menu isn't open yet)
async function loadServices() {
  const services = await getCachedServices().catch(() => []);
  const marked = services.filter((s) => s.featured);
  const seen = new Set();
  const spa = services.filter((s) => isBookedOnline(s));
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
    <section className="pt-16 md:pt-24">
      <div className="mx-auto mb-6 flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 sm:px-8 md:mb-8">
        <h2 className="font-display text-3xl text-balance md:text-[2.75rem] md:leading-tight">{title}</h2>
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
  const [all, ratings] = await Promise.all([promise, safeRatings()]);
  const products = mixProducts(all, MAX_PRODUCTS); // another mix of brands on every visit
  if (!products.length) return null;
  const cards = products.map((p) => <ProductCard key={p.id} product={p} rating={ratings[`product:${p.id}`]} />);
  return (
    <Section title={t('Шилдэг бүтээгдэхүүн')} href="/shop" linkLabel={t('Бүх бүтээгдэхүүн')}>
      {products.length >= MOVES_FROM ? (
        <Drift label={t('Шилдэг бүтээгдэхүүн')} itemClassName="w-[17.5rem] sm:w-80">{cards}</Drift>
      ) : products.length === 1 ? (
        <div className={STILL}><ProductSpotlight product={products[0]} rating={ratings[`product:${products[0].id}`]} /></div>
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
  const [services, ratings] = await Promise.all([loadServices(), safeRatings()]);
  if (!services.length) return null;
  return (
    <Section title={t('Онцлох үйлчилгээ')} href="/services" linkLabel={t('Бүх үйлчилгээ')}>
      <div className={`${STILL} grid gap-5 sm:grid-cols-2 lg:grid-cols-3 max-sm:[&>*:nth-child(n+4)]:hidden`}>
        {services.map((s) => <ServiceCard key={s.id} service={s} rating={ratings[`service:${s.id}`]} />)}
      </div>
    </Section>
  );
}

async function CustomerReviews() {
  const t = await getT();
  const reviews = await latestReviews(MAX_REVIEWS).catch((error) => {
    console.error('Home reviews error:', error);
    return [];
  });
  if (!reviews.length) return null;
  return (
    <Section title={t('Үйлчлүүлэгчдийн сэтгэгдэл')}>
      <div className={`${STILL} grid gap-5 ${reviews.length > 1 ? 'md:grid-cols-2' : ''} ${reviews.length > 2 ? 'lg:grid-cols-3' : ''}`}>
        {reviews.map((r) => (
          <ReviewCard
            key={r.id}
            review={{ ...r, reply: '' }}
            t={t}
            className="rounded-3xl bg-lilac-soft p-6 sm:p-7"
            about={(
              <Link href={`${r.kind === 'product' ? '/shop' : '/services'}/${r.targetId}#reviews`} className="mt-auto inline-flex min-h-11 items-end pt-3 text-base font-semibold text-primary hover:underline">{t(r.targetName)}</Link>
            )}
          />
        ))}
      </div>
    </Section>
  );
}

export default async function HomePage() {
  const t = await getT();
  const products = loadProducts();
  const news = loadNews(products);
  const { details } = salonInfo;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Name and buttons, a photo under an arch, the current promotion */}
      <section className="overflow-hidden bg-lilac-soft">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pt-12 pb-14 sm:px-8 md:py-16 lg:grid-cols-[1.15fr_1fr] lg:gap-12 xl:grid-cols-[1.2fr_0.72fr_0.95fr] xl:gap-10">
          <div>
            <p className="text-lg font-semibold text-violet sm:text-xl">{t('Өөртөө цаг гаргаарай')}</p>
            <h1 className="mt-3 font-display text-[2.75rem] leading-[1.12] text-balance sm:text-6xl xl:text-[4.25rem]">Aroma Beauty Clinic & Spa</h1>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-pretty text-muted-foreground">{t('Далайн гаралтай Thalgo арчилгаа, арома массаж, нүүрний үйлчилгээ. Маршал Таунд, өдөр бүр {0}.', details.workingHours)}</p>
            <div className="mt-8 flex flex-wrap gap-2 sm:gap-3">
              <Link href="/booking" className="inline-flex h-13 items-center rounded-full bg-primary px-5 text-base font-bold text-primary-foreground hover:bg-primary/90 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary sm:px-8 sm:text-lg">{t('Цаг захиалах')}</Link>
              <Link href="/shop" className="inline-flex h-13 items-center rounded-full border border-primary bg-white px-5 text-base font-bold text-primary hover:bg-primary/5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary sm:px-8 sm:text-lg">{t('Бүтээгдэхүүн')}</Link>
            </div>
          </div>
          <div className="relative hidden overflow-hidden arch-1/2 xl:block">
            <Image src={PHOTOS.hero} alt="" fill preload sizes="320px" className="object-cover object-[42%_50%]" />
          </div>
          <Suspense fallback={<div className="h-[34rem]" />}>
            <Special news={news} />
          </Suspense>
        </div>
      </section>

      {/* Kinds of treatments */}
      <Section title={t('Танд юу хэрэгтэй вэ?')} href="/services" linkLabel={t('Бүх үйлчилгээ')}>
        <ul className={`${STILL} grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4`}>
          {TREATMENTS.map((c) => (
            <li key={c.label}>
              <Link href={c.href || `/services?type=${encodeURIComponent(c.type)}`} className="group block rounded-3xl text-center focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-primary">
                <span className="relative block overflow-hidden bg-lilac arch-3/4">
                  <Image src={c.photo} alt="" fill sizes="(min-width: 1024px) 290px, 50vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none" />
                </span>
                <span className="mt-4 block font-display text-xl leading-snug text-balance group-hover:text-primary sm:text-2xl">{t(c.label)}</span>
                <span className="mt-0.5 block text-base text-muted-foreground">{t(c.hint)}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className={`${STILL} mt-10`}><FinderLink className="mx-auto max-w-2xl" /></div>
      </Section>

      <Suspense fallback={<div className="h-[36rem]" />}>
        <Products products={products} />
      </Suspense>

      <Section title={t('Манай брэндүүд')}>
        <BrandLogos className={STILL} />
      </Section>

      <Suspense fallback={null}>
        <Services />
      </Suspense>

      {/* Gift card */}
      <section className="mt-16 bg-lilac-soft md:mt-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-8 md:grid-cols-2 md:py-20 lg:gap-20">
          <GiftCard t={t} amount={200000} to={t('Хайртай хүндээ')} className="w-full max-w-lg justify-self-center" />
          <div>
            <h2 className="font-display text-3xl text-balance md:text-[2.75rem] md:leading-tight">{t('Амралт бэлэглээрэй')}</h2>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-pretty text-muted-foreground">{t('Бэлгийн картыг онлайнаар аваад тэр дороо илгээнэ. Үйлчилгээ, бүтээгдэхүүний алинд ч ашиглаж болно.')}</p>
            <Link href="/gift" className="mt-7 inline-flex h-13 items-center rounded-full bg-primary px-8 text-lg font-bold text-primary-foreground hover:bg-primary/90">{t('Бэлгийн карт авах')}</Link>
          </div>
        </div>
      </section>

      <Suspense fallback={null}>
        <CustomerReviews />
      </Suspense>
      <Suspense fallback={null}>
        <News news={news} />
      </Suspense>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-8 md:py-24">
        <dl className="grid gap-8 border-t border-border pt-10 md:grid-cols-3 md:gap-12">
          {REASONS.map((r) => (
            <div key={r.title}>
              <dt className="font-display text-2xl">{t(r.title)}</dt>
              <dd className="mt-2 text-base leading-relaxed text-muted-foreground">{t(r.text)}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
