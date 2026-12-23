import Link from 'next/link';
import { getT } from '@/lib/getT';

const PARAGRAPHS = [
  'Aroma Spa нь Улаанбаатар хотод байрлах, далайн гаралтай бүтээгдэхүүнд суурилсан гоо сайхан, спа төв. Далайн эдгээх хүчийг бид өөрсдийн онцлог үйлчилгээгээр танд хүргэдэг.',
  'Манай мэргэжилтнүүд чанартай бүтээгдэхүүн ашиглаж, үйлчилгээ бүрийг таны бие, сэтгэлийг сэргээх мөч болгохыг зорьдог. Жинхэнэ гоо сайхан дотоод амар амгалангаас эхэлдэг гэдэгт бид итгэдэг.',
];

export default async function AboutPage() {
  const t = await getT();
  return (
    <div className="mx-auto max-w-4xl px-4 pt-12 pb-20 md:pt-16">
      <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">{t('Бидний тухай')}</h1>
      <div
        className="mt-8 h-64 rounded-3xl bg-muted bg-cover bg-center md:h-96"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1544161515-4ab6ce6db874?q=80&w=2070&auto=format&fit=crop')" }}
      />
      <div className="mt-10 max-w-prose space-y-6 text-lg leading-relaxed text-pretty text-muted-foreground">
        {PARAGRAPHS.map((p) => <p key={p}>{t(p)}</p>)}
      </div>
      <h2 className="mt-10 text-2xl font-extrabold tracking-tight">{t('Бидний зорилго')}</h2>
      <p className="mt-3 max-w-prose text-lg leading-relaxed text-pretty text-muted-foreground">
        {t('Далайн гаралтай, үр дүнтэй арчилгаагаар бие, сэтгэлийг тань сэргээх тав тухтай үйлчилгээг хүргэх.')}
      </p>
      <Link href="/booking" className="mt-10 inline-flex h-13 items-center rounded-full bg-primary px-7 text-lg font-bold text-primary-foreground hover:bg-primary/90">{t('Цаг захиалах')}</Link>
    </div>
  );
}
