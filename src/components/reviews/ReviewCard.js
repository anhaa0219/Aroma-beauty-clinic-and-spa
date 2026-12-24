import { BadgeCheck } from 'lucide-react';
import Stars from '@/components/reviews/Stars';

/** t is passed in, so both server and client pages can use it. */
export default function ReviewCard({ review, t, about, className = '' }) {
  return (
    <article className={`flex flex-col ${className}`}>
      <p className="relative flex items-center gap-3">
        <Stars value={review.stars} className="h-5 w-5" />
        <span className="sr-only">{t('{0} од', review.stars)}</span>
        <time dateTime={review.date} className="text-sm text-muted-foreground tabular-nums">{review.date.replaceAll('-', '.')}</time>
      </p>
      {review.text && <p className="mt-3 text-base leading-relaxed text-pretty break-words whitespace-pre-line">{review.text}</p>}
      <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-base">
        <b>{review.name}</b>
        {review.verified && (
          <span className="inline-flex items-center gap-1 text-sm font-medium text-primary"><BadgeCheck className="h-4 w-4" /> {t('Баталгаажсан худалдан авалт')}</span>
        )}
      </p>
      {about}
      {review.reply && (
        <div className="mt-4 rounded-2xl bg-lilac-soft p-4 text-base">
          <p className="font-bold text-violet">{t('Aroma Spa-ийн хариу')}</p>
          <p className="mt-1 leading-relaxed break-words whitespace-pre-line">{review.reply}</p>
        </div>
      )}
    </article>
  );
}
