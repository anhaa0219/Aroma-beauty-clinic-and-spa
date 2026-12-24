import { Star } from 'lucide-react';
import ReviewCard from '@/components/reviews/ReviewCard';
import ReviewForm from '@/components/reviews/ReviewForm';
import Stars from '@/components/reviews/Stars';
import { getT } from '@/lib/getT';
import { listReviews } from '@/lib/reviewStore';

/** Average, the spread of stars, every comment, and the form. */
export default async function Reviews({ kind, id }) {
  const t = await getT();
  const reviews = await listReviews(kind, id).catch((error) => {
    console.error('Reviews error:', error);
    return [];
  });
  const count = reviews.length;
  const average = count ? reviews.reduce((sum, r) => sum + r.stars, 0) / count : 0;

  return (
    <section id="reviews" className="mt-16 scroll-mt-28 border-t border-border pt-12 md:mt-24 md:pt-16">
      <h2 className="font-display text-3xl md:text-4xl">{t('Үнэлгээ, сэтгэгдэл')}</h2>
      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[20rem_1fr] lg:gap-16">
        {count > 0 ? (
          <div>
            <p className="flex items-center gap-4">
              <span className="font-display text-6xl tabular-nums">{average.toFixed(1)}</span>
              <span>
                <Stars value={average} className="h-5 w-5" />
                <span className="block text-base text-muted-foreground">{t('{0} сэтгэгдэл', count)}</span>
              </span>
            </p>
            <ul className="mt-6 space-y-2">
              {[5, 4, 3, 2, 1].map((n) => {
                const amount = reviews.filter((r) => r.stars === n).length;
                return (
                  <li key={n} className="flex items-center gap-3 text-base tabular-nums">
                    <span className="flex w-9 items-center gap-1">{n} <Star className="h-4 w-4 fill-amber-500 text-amber-500" /></span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-foreground/10"><span className="block h-full rounded-full bg-amber-500" style={{ width: `${(amount / count) * 100}%` }} /></span>
                    <span className="w-6 text-right text-muted-foreground">{amount}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <p className="text-lg text-pretty text-muted-foreground">{t('Одоогоор сэтгэгдэл алга. Та хамгийн түрүүнд бичээрэй.')}</p>
        )}
        <div className="min-w-0">
          <ReviewForm kind={kind} id={id} />
          {count > 0 && (
            <ul className="mt-8 divide-y divide-border">
              {reviews.map((r) => <li key={r.id} className="py-7 first:pt-0"><ReviewCard review={r} t={t} /></li>)}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
