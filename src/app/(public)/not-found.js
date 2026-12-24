import Link from 'next/link';
import { getT } from '@/lib/getT';

export default async function NotFound() {
  const t = await getT();
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-4 py-20 text-center">
      <p className="text-xl font-semibold text-violet">404</p>
      <h1 className="mt-2 font-display text-4xl leading-tight text-balance md:text-6xl">{t('Хуудас олдсонгүй')}</h1>
      <p className="mt-5 max-w-md text-lg text-pretty text-muted-foreground">{t('Хаяг буруу эсвэл хуудас устсан байна.')}</p>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Link href="/" className="inline-flex h-13 items-center rounded-full bg-primary px-7 text-lg font-bold text-primary-foreground hover:bg-primary/90">{t('Нүүр хуудас')}</Link>
        <Link href="/services" className="inline-flex h-13 items-center rounded-full border border-primary px-7 text-lg font-bold text-primary hover:bg-primary/5">{t('Үйлчилгээ үзэх')}</Link>
      </div>
    </div>
  );
}
