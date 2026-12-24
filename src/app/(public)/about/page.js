import Image from 'next/image';
import Link from 'next/link';
import { GALLERY, PHOTOS } from '@/lib/stockPhotos';
import { getT } from '@/lib/getT';

const PARAGRAPHS = [
  'Aroma Spa нь Улаанбаатар хотод байрлах, далайн гаралтай бүтээгдэхүүнд суурилсан гоо сайхан, спа төв. Далайн эдгээх хүчийг бид өөрсдийн онцлог үйлчилгээгээр танд хүргэдэг.',
  'Манай мэргэжилтнүүд чанартай бүтээгдэхүүн ашиглаж, үйлчилгээ бүрийг таны бие, сэтгэлийг сэргээх мөч болгохыг зорьдог. Жинхэнэ гоо сайхан дотоод амар амгалангаас эхэлдэг гэдэгт бид итгэдэг.',
];

export async function generateMetadata() {
  const t = await getT();
  return { title: t('Бидний тухай'), description: t(PARAGRAPHS[0]) };
}

export default async function AboutPage() {
  const t = await getT();
  return (
    <div className="mx-auto max-w-4xl px-4 pt-12 pb-20 md:pt-16">
      <h1 className="font-display text-4xl md:text-5xl">{t('Бидний тухай')}</h1>
      <div className="relative mt-8 h-64 overflow-hidden rounded-3xl bg-lilac md:h-96">
        <Image src={PHOTOS.gift} alt="" fill preload sizes="(min-width: 896px) 864px, 100vw" className="object-cover" />
      </div>
      <div className="mt-10 max-w-prose space-y-6 text-lg leading-relaxed text-pretty text-muted-foreground">
        {PARAGRAPHS.map((p) => <p key={p}>{t(p)}</p>)}
      </div>
      <h2 className="mt-10 font-display text-2xl">{t('Бидний зорилго')}</h2>
      <p className="mt-3 max-w-prose text-lg leading-relaxed text-pretty text-muted-foreground">
        {t('Далайн гаралтай, үр дүнтэй арчилгаагаар бие, сэтгэлийг тань сэргээх тав тухтай үйлчилгээг хүргэх.')}
      </p>
      <ul className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
        {GALLERY.map((src) => (
          <li key={src} className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-lilac">
            <Image src={src} alt="" fill sizes="(min-width: 768px) 280px, 50vw" className="object-cover" />
          </li>
        ))}
      </ul>
      <Link href="/booking" className="mt-10 inline-flex h-13 items-center rounded-full bg-primary px-7 text-lg font-bold text-primary-foreground hover:bg-primary/90">{t('Цаг захиалах')}</Link>
    </div>
  );
}
