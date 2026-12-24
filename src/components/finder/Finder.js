'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ChevronRight, Clock, RotateCcw } from 'lucide-react';
import RatingLine from '@/components/reviews/RatingLine';
import BookButton from '@/components/services/BookButton';
import { CART_ON } from '@/lib/features';
import AddToCart from '@/components/shop/AddToCart';
import ProductPhoto from '@/components/shop/ProductPhoto';
import { salonInfo } from '@/lib/data';
import { BUDGETS, GOALS, TIMES, findFor } from '@/lib/finder';
import { formatMoney } from '@/lib/formatters';
import { servicePhoto } from '@/lib/stockPhotos';
import { useT } from '@/components/LangProvider';

const QUESTIONS = [
  { name: 'goal', title: 'Юу хийлгэмээр байна?', options: GOALS },
  { name: 'minutes', title: 'Хэр хугацаатай вэ?', options: TIMES },
  { name: 'budget', title: 'Ямар үнэтэй байвал тохирох вэ?', options: BUDGETS },
];

function Result({ answers, services, products }) {
  const t = useT();
  const { services: [best, ...others], exact, product } = findFor(answers, services, products);
  if (!best) {
    return (
      <p className="mt-6 text-lg text-muted-foreground">{t('Одоогоор тохирох үйлчилгээ алга. Утсаар зөвлөгөө аваарай:')}{' '}
        <a href={`tel:${salonInfo.details.bookingPhone}`} className="font-bold text-primary underline underline-offset-4">{salonInfo.details.bookingPhone}</a>
      </p>
    );
  }
  return (
    <>
      {!exact && <p className="mt-4 text-lg text-muted-foreground">{t('Хугацаа, үнэд тань яг таарах нь алга. Хамгийн ойр нь энэ:')}</p>}
      <div className={`mt-8 grid gap-5 ${product ? 'md:grid-cols-[1.3fr_1fr]' : ''}`}>
        <section className="flex flex-col rounded-3xl bg-lilac-soft p-6">
          <p className="text-base font-semibold text-violet">{t('Салон дээр')}</p>
          <div className="relative mt-3 aspect-[16/9] overflow-hidden rounded-2xl bg-lilac"><Image src={servicePhoto(best)} alt="" fill sizes="(min-width: 768px) 520px, 100vw" className="object-cover" /></div>
          <h2 className="mt-5 font-display text-3xl leading-tight text-balance"><Link href={`/services/${best.id}`} className="hover:text-primary">{t(best.name)}</Link></h2>
          <RatingLine rating={best.rating} className="mt-2" />
          <p className="mt-3 text-base leading-relaxed text-pretty text-muted-foreground">{t(best.description)}</p>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-6">
            <p className="flex flex-wrap items-center gap-x-4">
              <b className="text-2xl font-extrabold tabular-nums">{formatMoney(best.price)}</b>
              <span className="inline-flex items-center gap-1.5 text-base text-muted-foreground"><Clock className="h-4 w-4" /> {best.durationMinutes} {t('мин')}</span>
            </p>
            <BookButton service={best} large />
          </div>
        </section>

        {product && (
          <section className="flex flex-col rounded-3xl border border-border p-6">
            <p className="text-base font-semibold text-violet">{t('Гэртээ үргэлжлүүлэх')}</p>
            <Link href={`/shop/${product.id}`} className="group mt-3 block">
              <ProductPhoto product={product} sizes="380px" className="aspect-[16/10] rounded-2xl" />
              <h2 className="mt-4 text-lg leading-snug font-bold text-pretty group-hover:text-primary">{t(product.name)}</h2>
            </Link>
            <p className="mt-1 mb-5 text-xl font-extrabold text-primary tabular-nums">{formatMoney(product.price)}</p>
            {CART_ON ? (
              <AddToCart product={product} className="mt-auto w-full" />
            ) : (
              <Link href={`/shop/${product.id}`} className="mt-auto inline-flex h-13 w-full items-center justify-center rounded-full border border-primary bg-white px-5 text-base font-bold text-primary hover:bg-primary/5">{t('Худалдан авах')}</Link>
            )}
          </section>
        )}
      </div>

      {others.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-2xl">{t('Мөн тохирох')}</h2>
          <ul className="mt-3 divide-y divide-border border-y border-border">
            {others.map((s) => (
              <li key={s.id}>
                <Link href={`/services/${s.id}`} className="flex items-center gap-4 py-4 hover:text-primary">
                  <span className="min-w-0 flex-1 text-base font-semibold sm:text-lg">{t(s.name)}<span className="block text-base font-normal text-muted-foreground">{s.durationMinutes} {t('мин')}</span></span>
                  <b className="tabular-nums">{formatMoney(s.price)}</b>
                  <ChevronRight className="h-5 w-5 shrink-0 text-primary" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

export default function Finder({ services, products }) {
  const t = useT();
  const [answers, setAnswers] = useState([]);
  const title = useRef(null);
  const question = QUESTIONS[answers.length];

  // Read out the next question, and show it from its top
  useEffect(() => {
    if (!answers.length) return;
    title.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [answers.length]);

  const back = 'inline-flex min-h-11 cursor-pointer items-center gap-2 text-base font-semibold text-primary';
  return (
    <div className={`mx-auto px-4 pt-10 pb-20 sm:px-8 md:pt-16 ${question ? 'max-w-2xl' : 'max-w-5xl'}`}>
      {question && (
        <div className="mb-6 flex gap-2" role="img" aria-label={t('{0}-р асуулт, нийт 3', answers.length + 1)}>
          {QUESTIONS.map((q, i) => <span key={q.name} className={`h-1.5 flex-1 rounded-full ${i <= answers.length ? 'bg-violet' : 'bg-lilac'}`} />)}
        </div>
      )}
      <h1 ref={title} tabIndex={-1} className="font-display text-4xl text-balance outline-none md:text-5xl">{question ? t(question.title) : t('Танд энэ тохирно')}</h1>

      {question ? (
        <>
          <ul className="mt-8 grid gap-3">
            {question.options.map((o) => (
              <li key={o.label}>
                <button type="button" onClick={() => setAnswers([...answers, o.key])} className="flex min-h-18 w-full cursor-pointer items-center gap-4 rounded-2xl border border-border bg-white px-5 py-4 text-left transition-colors hover:border-violet hover:bg-lilac-soft focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">
                  <span className="flex-1 text-lg font-bold">{t(o.label)}{o.hint && <span className="block text-base font-normal text-muted-foreground">{t(o.hint)}</span>}</span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-violet" />
                </button>
              </li>
            ))}
          </ul>
          {answers.length > 0 && <button type="button" onClick={() => setAnswers(answers.slice(0, -1))} className={`mt-5 ${back}`}><ArrowLeft className="h-4 w-4" /> {t('Буцах')}</button>}
        </>
      ) : (
        <>
          <Result answers={{ goal: answers[0], minutes: answers[1], budget: answers[2] }} services={services} products={products} />
          <button type="button" onClick={() => setAnswers([])} className={`mt-8 ${back}`}><RotateCcw className="h-4 w-4" /> {t('Дахин эхлэх')}</button>
        </>
      )}
    </div>
  );
}
